// Reservation lifecycle: holds → payment-confirmed bookings → completion, cancellation, refunds, credits.
// Storage is abstracted behind a Store with an atomic `transaction(fn)`; MemoryStore is the
// reference implementation used by tests. A production store must provide the same guarantee
// (e.g. a database transaction with a unique/exclusion constraint on the property time range).
import { randomUUID, createHmac, timingSafeEqual } from 'node:crypto'
import { BookingError, isActive, planReservation, findPackage } from './rules.js'
import { MINUTE } from './time.js'

export const HOLD_MINUTES = 10
export const DAMAGE_HOLD_AMOUNT = 250
const CANCEL_REFUND_WINDOW_HOURS = 48

/** Allowed status transitions. Anything else is rejected. */
export const TRANSITIONS = {
	hold: ['confirmed', 'expired', 'canceled'],
	confirmed: ['completed', 'canceled', 'rescheduled', 'credit_issued', 'refunded'],
	rescheduled: ['completed', 'canceled', 'credit_issued', 'refunded'],
	canceled: ['refunded', 'credit_issued'],
	completed: ['refunded'], // e.g. goodwill refund, recorded explicitly
	credit_issued: [],
	refunded: [],
	expired: [],
}

export class MemoryStore {
	constructor() { this.reservations = new Map(); this.giftCards = new Map(); this.events = []; this.lock = Promise.resolve() }
	/** Serialize all writes, like a database transaction with row locks. */
	transaction(fn) {
		const run = this.lock.then(() => fn(this))
		this.lock = run.catch(() => {})
		return run
	}
	listReservations() { return [...this.reservations.values()] }
	getReservation(id) { return this.reservations.get(id) ?? null }
	saveReservation(r) { this.reservations.set(r.id, r); return r }
	audit(entry) { this.events.push({ at: Date.now(), ...entry }) }
}

function transition(r, to, store, meta = {}) {
	if (!TRANSITIONS[r.status]?.includes(to)) throw new BookingError('invalid_transition', `Cannot move a ${r.status} reservation to ${to}.`)
	store.audit({ reservation: r.id, from: r.status, to, ...meta })
	r.status = to
	r.updatedAt = Date.now()
}

/** Price a planned reservation in whole dollars. */
export function priceReservation(catalog, plan, { collectionId, campaign } = {}) {
	const pkg = findPackage(catalog, plan.packageId)
	let base = pkg.price
	if (pkg.collections) {
		const c = pkg.collections.find((x) => x.id === collectionId)
		if (!c) throw new BookingError('collection_required', 'Choose a collection.')
		base = c.price
	}
	if (campaign) base = campaign.price
	const addOns = plan.addOns.map((id) => catalog.addOns.find((a) => a.id === id)).filter((a) => a.timing === 'prepaid')
	const addOnTotal = addOns.reduce((n, a) => n + a.price, 0)
	return { base, addOnTotal, total: base + addOnTotal, currency: 'USD' }
}

/**
 * Create a temporary hold. Runs inside a transaction so two guests cannot hold the same time.
 * Guest details are required up front; both adults must confirm they are 21+.
 */
export function createHold(store, ctx, request, { now = Date.now(), campaign = null } = {}) {
	return store.transaction((s) => {
		const g = request.guests ?? []
		if (g.length !== 2 || !g.every((x) => x.name && x.email && x.over21 === true)) throw new BookingError('guests_required', 'Names, emails, and 21+ confirmation are required for both guests.')
		const existing = s.listReservations().filter((r) => isActive(r, now))
		const plan = planReservation({ ...ctx, existing }, request)
		const price = priceReservation(ctx.catalog, plan, { collectionId: request.collectionId, campaign })
		const r = {
			id: randomUUID(),
			status: 'hold',
			...plan,
			collectionId: request.collectionId ?? null,
			campaignId: campaign?.id ?? null,
			price,
			guests: g.map(({ name, email, phone }) => ({ name, email, phone: phone ?? null })),
			dietary: request.dietary ?? null,
			waivers: { required: 2, completed: [] },
			photoConsent: findPackage(ctx.catalog, plan.packageId).id === 'boudoir-night' ? { required: 2, completed: [], marketingOptIn: [] } : null,
			damageHold: { amount: DAMAGE_HOLD_AMOUNT, status: 'not_started' },
			payment: { status: 'unpaid', processorRef: null, amountPaid: 0 },
			holdExpiresAt: now + HOLD_MINUTES * MINUTE,
			createdAt: now,
		}
		s.saveReservation(r)
		s.audit({ reservation: r.id, to: 'hold' })
		return r
	})
}

/** Constant-time HMAC-SHA256 webhook signature check. Processor adapters supply the exact header format. */
export function verifyWebhookSignature(rawBody, signatureHex, secret) {
	if (!secret || !signatureHex) return false
	const expected = createHmac('sha256', secret).update(rawBody).digest()
	const given = Buffer.from(String(signatureHex), 'hex')
	return given.length === expected.length && timingSafeEqual(given, expected)
}

/**
 * Apply a VERIFIED payment event. This is the only path that confirms a reservation.
 * event: { type: 'payment.succeeded'|'payment.failed', reservationId, amount, processorRef }
 */
export async function applyPaymentEvent(store, event, { verified, now = Date.now() }) {
	if (!verified) throw new BookingError('unverified_webhook', 'Webhook signature could not be verified.')
	return store.transaction((s) => {
		const r = s.getReservation(event.reservationId)
		if (!r) throw new BookingError('not_found', 'Reservation not found.')
		if (r.payment.processorRef === event.processorRef && r.status === 'confirmed') return r // idempotent replay
		if (event.type === 'payment.failed') {
			r.payment.status = 'failed'
			if (r.status === 'hold') transition(r, 'canceled', s, { reason: 'payment_failed' })
			return r
		}
		if (event.type !== 'payment.succeeded') return r
		if (event.amount !== r.price.total) throw new BookingError('amount_mismatch', 'Paid amount does not match the reservation total.')
		if (r.status !== 'hold') throw new BookingError('not_holding', `Reservation is ${r.status}; payment needs manual review.`)
		// A late payment for an expired hold is only accepted if the time is still free.
		if (r.holdExpiresAt <= now) {
			const clash = s.listReservations().some((o) => o.id !== r.id && isActive(o, now) && o.startsAt < r.resetUntil && r.startsAt < o.endsAt + (r.resetUntil - r.endsAt))
			if (clash) { r.payment.status = 'needs_refund'; transition(r, 'expired', s, { reason: 'late_payment_conflict' }); return r }
		}
		r.payment = { status: 'paid', processorRef: event.processorRef, amountPaid: event.amount }
		transition(r, 'confirmed', s, { processorRef: event.processorRef })
		return r
	})
}

/** What a cancellation earns under the proposed terms (final policy pending review). */
export function cancellationOutcome(r, now = Date.now()) {
	const hours = (r.startsAt - now) / 3600000
	if (hours >= CANCEL_REFUND_WINDOW_HOURS) return { type: 'refund', amount: r.payment.amountPaid }
	return { type: 'credit', amount: r.payment.amountPaid }
}

export function cancelReservation(store, id, { now = Date.now(), actor }) {
	return store.transaction((s) => {
		const r = s.getReservation(id)
		if (!r) throw new BookingError('not_found', 'Reservation not found.')
		const outcome = r.status === 'hold' ? { type: 'none', amount: 0 } : cancellationOutcome(r, now)
		transition(r, 'canceled', s, { actor })
		r.cancellation = { at: now, outcome, actor }
		return r
	})
}

/** Admin-only: record the refund/credit once the processor confirms it. */
export function settleCancellation(store, id, { type, processorRef, actor }) {
	return store.transaction((s) => {
		const r = s.getReservation(id)
		transition(r, type === 'refund' ? 'refunded' : 'credit_issued', s, { processorRef, actor })
		return r
	})
}

export function rescheduleReservation(store, ctx, id, { date, start, now = Date.now(), actor }) {
	return store.transaction((s) => {
		const r = s.getReservation(id)
		if (!r) throw new BookingError('not_found', 'Reservation not found.')
		const others = s.listReservations().filter((o) => o.id !== id && isActive(o, now))
		const plan = planReservation({ ...ctx, existing: others }, { packageId: r.packageId, date, start, addOns: r.addOns })
		transition(r, 'rescheduled', s, { actor, from: { date: r.date, start: r.start } })
		Object.assign(r, { date: plan.date, start: plan.start, startsAt: plan.startsAt, endsAt: plan.endsAt, resetUntil: plan.resetUntil })
		return r
	})
}

/** Damage authorization state. Never converted to a fee automatically. */
export const DAMAGE_HOLD_TRANSITIONS = {
	not_started: ['authorized', 'failed'],
	authorized: ['released', 'captured', 'expired'],
	failed: ['authorized'],
	released: [], captured: [], expired: [],
}
export function updateDamageHold(r, to, { actor, reason, amount } = {}) {
	if (!DAMAGE_HOLD_TRANSITIONS[r.damageHold.status].includes(to)) throw new BookingError('invalid_damage_hold', `Cannot move damage hold from ${r.damageHold.status} to ${to}.`)
	if (to === 'captured') {
		if (!actor || !reason) throw new BookingError('capture_requires_reason', 'Capturing a damage hold requires an admin and a documented reason.')
		if (amount > r.damageHold.amount) throw new BookingError('capture_exceeds_hold', 'Cannot capture more than the authorized amount.')
	}
	r.damageHold = { ...r.damageHold, status: to, ...(to === 'captured' ? { capturedAmount: amount, reason, actor } : {}) }
	return r
}

/** Both guests must finish waivers before arrival instructions can be released. */
export function canReleaseArrivalInstructions(r) {
	return r.status === 'confirmed' || r.status === 'rescheduled'
		? r.waivers.completed.length >= r.waivers.required && (!r.photoConsent || r.photoConsent.completed.length >= r.photoConsent.required)
		: false
}
