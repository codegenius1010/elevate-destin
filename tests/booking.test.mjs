import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { addOns, amenities, availabilityTemplate, campaigns, packages, dateNights } from '../src/content/date-nights.js'
import { boudoirMini, boudoirNight } from '../archive/boudoir-night/catalog.js'
import { zonedToUtc, toLocal } from '../server/date-nights/time.js'
import { eligibleAddOns, planReservation, publicAvailability, slotsForDate, BookingError } from '../server/date-nights/rules.js'
import { MemoryStore, createHold, applyPaymentEvent, verifyWebhookSignature, cancelReservation, cancellationOutcome, updateDamageHold, canReleaseArrivalInstructions, rescheduleReservation } from '../server/date-nights/booking.js'
import { generateCode, isWellFormed, issueGiftCard, redeemGiftCard, hashCode, voidGiftCard } from '../server/date-nights/gift-cards.js'
import { applicableCampaign, campaignRemaining } from '../server/date-nights/campaigns.js'
import { assertLaunchReady, readLaunchGates } from '../server/date-nights/launch-gates.js'
import { contributionMargin, occupancy, revenueSummary } from '../server/date-nights/reporting.js'

const catalog = { packages, addOns, amenities }
// Friday Jan 15 2027 and Saturday Jan 16 2027 are operating dates; Mar 12/13 2027 straddle the DST change.
const calendar = { operatingDates: ['2027-01-15', '2027-01-16', '2027-03-13', '2027-03-06'], blackouts: [], closedSlots: [] }
const ctx = { catalog, template: availabilityTemplate, calendar }
// Boudoir Night is archived (not on the site); the engine rules it relies on stay covered.
const archivedCtx = {
	catalog: { packages: [...packages, boudoirNight], addOns: [...addOns, boudoirMini], amenities },
	template: { ...availabilityTemplate, weekdays: { ...availabilityTemplate.weekdays, friday: { enabled: true, slots: [{ start: '19:30', packages: ['signature-evening', 'boudoir-night'], final: true }] } } },
	calendar,
}
const guests = [{ name: 'A', email: 'a@example.com', over21: true }, { name: 'B', email: 'b@example.com', over21: true }]
const NOW = Date.parse('2027-01-01T12:00:00Z')
const code = (fn) => { try { fn(); return null } catch (e) { return e.code } }
const asyncCode = async (p) => { try { await p; return null } catch (e) { return e.code } }

test('Chicago time converts correctly across daylight saving', () => {
	assert.equal(new Date(zonedToUtc('2027-01-15', '19:30', 'America/Chicago')).toISOString(), '2027-01-16T01:30:00.000Z') // CST, UTC-6
	assert.equal(new Date(zonedToUtc('2027-03-13', '19:30', 'America/Chicago')).toISOString(), '2027-03-14T01:30:00.000Z') // DST starts Mar 14 2027 → still CST (UTC-6) on Mar 13
	assert.equal(new Date(zonedToUtc('2027-03-20', '19:30', 'America/Chicago')).toISOString(), '2027-03-21T00:30:00.000Z') // CDT, UTC-5
	assert.throws(() => zonedToUtc('2027-03-14', '02:30', 'America/Chicago')) // skipped hour
	assert.deepEqual(toLocal(Date.parse('2027-01-16T01:30:00Z'), 'America/Chicago'), { date: '2027-01-15', time: '19:30' })
})

test('slots only exist on owner-selected operating dates, and respect blackouts', () => {
	assert.equal(slotsForDate('2027-01-22', availabilityTemplate, calendar).length, 0) // Friday, but not selected
	assert.equal(slotsForDate('2027-01-15', availabilityTemplate, calendar).length, 3)
	assert.equal(slotsForDate('2027-01-15', availabilityTemplate, { ...calendar, blackouts: [{ date: '2027-01-15' }] }).length, 0)
	assert.equal(slotsForDate('2027-01-15', availabilityTemplate, { ...calendar, closedSlots: ['2027-01-15@15:00'] }).length, 2)
	assert.equal(slotsForDate('2027-01-14', availabilityTemplate, { ...calendar, operatingDates: ['2027-01-14'] }).length, 0) // Thursday disabled by default
})

test('Signature Evening only in the final slot; Fire & Ice in its slots', () => {
	assert.equal(code(() => planReservation(ctx, { packageId: 'signature-evening', date: '2027-01-15', start: '17:15' })), 'package_not_in_slot')
	const sig = planReservation(ctx, { packageId: 'signature-evening', date: '2027-01-15', start: '19:30' })
	assert.equal(sig.minutes, 150)
	assert.equal(toLocal(sig.endsAt, 'America/Chicago').time, '22:00')
	assert.ok(planReservation(ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00' }))
})

test('Boudoir Night cannot be scheduled while its duration is unresolved', () => {
	assert.equal(code(() => planReservation(archivedCtx, { packageId: 'boudoir-night', date: '2027-01-15', start: '19:30' })), 'duration_unresolved')
})

test('add-ons already included in a package are not offered', () => {
	const sig = eligibleAddOns(catalog, 'signature-evening').map((a) => a.id)
	assert.ok(!sig.includes('led-candle-fireplace'))
	assert.ok(!sig.includes('charcuterie'))
	assert.ok(!sig.includes('keepsake-photography'))
	const fi = eligibleAddOns(catalog, 'fire-and-ice').map((a) => a.id)
	assert.ok(fi.includes('led-candle-fireplace'))
	assert.ok(!fi.includes('additional-photos')) // no photos without a photo session
	assert.ok(eligibleAddOns(catalog, 'fire-and-ice', { selected: ['keepsake-photography'] }).some((a) => a.id === 'additional-photos'))
	assert.equal(code(() => planReservation(ctx, { packageId: 'signature-evening', date: '2027-01-15', start: '19:30', addOns: ['charcuterie'] })), 'ineligible_add_on')
})

test('extensions cannot eat into the reset period before the next slot', () => {
	assert.equal(code(() => planReservation(ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00', addOns: ['extra-hour'] })), 'extension_conflict')
	// Photography is not assumed to fit either: even 15 minutes collides with the 45-minute reset.
	assert.equal(code(() => planReservation({ ...ctx }, { packageId: 'fire-and-ice', date: '2027-01-15', start: '17:15', addOns: ['keepsake-photography'] }, )), 'fulfillment_unavailable')
	assert.equal(code(() => planReservation({ ...ctx, capabilities: { photographer: true } }, { packageId: 'fire-and-ice', date: '2027-01-15', start: '17:15', addOns: ['keepsake-photography'] })), 'extension_conflict')
	// The evening slot is last, so an extra hour fits (ends 11 PM, latest allowed).
	const p = planReservation(ctx, { packageId: 'signature-evening', date: '2027-01-15', start: '19:30', addOns: ['extra-hour'] })
	assert.equal(toLocal(p.endsAt, 'America/Chicago').time, '23:00')
	assert.equal(code(() => planReservation({ ...archivedCtx, capabilities: { photographer: true } }, { packageId: 'signature-evening', date: '2027-01-15', start: '19:30', addOns: ['extra-hour', 'boudoir-mini'] })), 'too_late')
})

test('firepit cinema requires the projector to be confirmed', () => {
	assert.equal(code(() => planReservation(ctx, { packageId: 'signature-evening', date: '2027-01-15', start: '19:30', addOns: ['firepit-cinema'] })), 'fulfillment_unavailable')
	assert.ok(planReservation({ ...ctx, capabilities: { projector: true } }, { packageId: 'signature-evening', date: '2027-01-15', start: '19:30', addOns: ['firepit-cinema'] }))
})

test('overlapping reservations and reset buffers are blocked', () => {
	const first = planReservation(ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00' })
	const existing = [{ ...first, status: 'confirmed' }]
	assert.ok(planReservation({ ...ctx, existing }, { packageId: 'fire-and-ice', date: '2027-01-15', start: '17:15' })) // exactly 45 min later
	assert.equal(code(() => planReservation({ ...ctx, existing }, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00' })), 'conflict')
	// An owner-added 4:45 PM slot (with 5:15 closed) still collides with the 3:00 PM guest's reset period.
	const tight = { ...ctx, calendar: { ...calendar, closedSlots: ['2027-01-15@17:15'], extraSlots: [{ date: '2027-01-15', start: '16:45', packages: ['fire-and-ice'] }] } }
	assert.equal(code(() => planReservation({ ...tight, existing }, { packageId: 'fire-and-ice', date: '2027-01-15', start: '16:45' })), 'conflict')
})

test('public availability exposes only dates, times, and package ids', () => {
	const slots = publicAvailability(ctx, '2027-01-15', null, NOW)
	assert.deepEqual(slots.map((s) => s.start), ['15:00', '17:15', '19:30'])
	assert.deepEqual(Object.keys(slots[0]).sort(), ['date', 'packages', 'start'])
	assert.deepEqual(slots[2].packages, ['signature-evening'])
})

test('concurrent holds for the same slot: exactly one wins', async () => {
	const store = new MemoryStore()
	const req = { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00', guests }
	const results = await Promise.allSettled([createHold(store, ctx, req, { now: NOW }), createHold(store, ctx, req, { now: NOW }), createHold(store, ctx, req, { now: NOW })])
	assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1)
	assert.ok(results.filter((r) => r.status === 'rejected').every((r) => r.reason.code === 'conflict'))
})

test('holds expire and free the slot', async () => {
	const store = new MemoryStore()
	const req = { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00', guests }
	await createHold(store, ctx, req, { now: NOW })
	assert.ok(await createHold(store, ctx, req, { now: NOW + 11 * 60000 }))
})

test('guests must be two adults who confirmed 21+', async () => {
	const store = new MemoryStore()
	assert.equal(await asyncCode(createHold(store, ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00', guests: [guests[0]] }, { now: NOW })), 'guests_required')
	assert.equal(await asyncCode(createHold(store, ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00', guests: [guests[0], { ...guests[1], over21: false }] }, { now: NOW })), 'guests_required')
})

test('only a verified, matching payment confirms a booking; failures release the hold', async () => {
	const store = new MemoryStore()
	const hold = await createHold(store, ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00', guests }, { now: NOW })
	assert.equal(hold.price.total, 299)
	assert.equal(await asyncCode(applyPaymentEvent(store, { type: 'payment.succeeded', reservationId: hold.id, amount: 299, processorRef: 'p1' }, { verified: false, now: NOW })), 'unverified_webhook')
	assert.equal(await asyncCode(applyPaymentEvent(store, { type: 'payment.succeeded', reservationId: hold.id, amount: 200, processorRef: 'p1' }, { verified: true, now: NOW })), 'amount_mismatch')
	const r = await applyPaymentEvent(store, { type: 'payment.succeeded', reservationId: hold.id, amount: 299, processorRef: 'p1' }, { verified: true, now: NOW })
	assert.equal(r.status, 'confirmed')
	assert.equal((await applyPaymentEvent(store, { type: 'payment.succeeded', reservationId: hold.id, amount: 299, processorRef: 'p1' }, { verified: true, now: NOW })).status, 'confirmed') // idempotent

	const hold2 = await createHold(store, ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '17:15', guests }, { now: NOW })
	const failed = await applyPaymentEvent(store, { type: 'payment.failed', reservationId: hold2.id }, { verified: true, now: NOW })
	assert.equal(failed.status, 'canceled')
	assert.ok(await createHold(store, ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '17:15', guests }, { now: NOW }))
})

test('webhook signatures are verified in constant time', () => {
	const body = '{"a":1}'
	const sig = createHmac('sha256', 'secret').update(body).digest('hex')
	assert.equal(verifyWebhookSignature(body, sig, 'secret'), true)
	assert.equal(verifyWebhookSignature(body, sig, 'other'), false)
	assert.equal(verifyWebhookSignature(body, 'zz', 'secret'), false)
	assert.equal(verifyWebhookSignature(body, sig, ''), false)
})

test('cancellation: refund with 48h notice, credit inside 48h', async () => {
	const r = { startsAt: NOW + 72 * 3600000, payment: { amountPaid: 599 } }
	assert.deepEqual(cancellationOutcome(r, NOW), { type: 'refund', amount: 599 })
	assert.deepEqual(cancellationOutcome({ ...r, startsAt: NOW + 24 * 3600000 }, NOW), { type: 'credit', amount: 599 })
})

test('status transitions are enforced; reschedule re-checks availability', async () => {
	const store = new MemoryStore()
	const a = await createHold(store, ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00', guests }, { now: NOW })
	await applyPaymentEvent(store, { type: 'payment.succeeded', reservationId: a.id, amount: 299, processorRef: 'x' }, { verified: true, now: NOW })
	const b = await createHold(store, ctx, { packageId: 'fire-and-ice', date: '2027-01-16', start: '15:00', guests }, { now: NOW })
	await applyPaymentEvent(store, { type: 'payment.succeeded', reservationId: b.id, amount: 299, processorRef: 'y' }, { verified: true, now: NOW })
	assert.equal(await asyncCode(rescheduleReservation(store, ctx, a.id, { date: '2027-01-16', start: '15:00', now: NOW, actor: 'owner' })), 'conflict')
	const moved = await rescheduleReservation(store, ctx, a.id, { date: '2027-01-16', start: '17:15', now: NOW, actor: 'owner' })
	assert.equal(moved.status, 'rescheduled')
	const c = await cancelReservation(store, b.id, { now: NOW, actor: 'guest' })
	assert.equal(c.status, 'canceled')
	assert.equal(c.cancellation.outcome.type, 'refund')
	assert.equal(await asyncCode(cancelReservation(store, b.id, { now: NOW, actor: 'guest' })), 'invalid_transition')
})

test('damage hold is never captured without an admin reason or beyond the hold', () => {
	const r = { damageHold: { amount: 250, status: 'not_started' } }
	updateDamageHold(r, 'authorized')
	assert.equal(code(() => updateDamageHold(r, 'captured', { amount: 100 })), 'capture_requires_reason')
	assert.equal(code(() => updateDamageHold(r, 'captured', { actor: 'owner', reason: 'broken glass', amount: 300 })), 'capture_exceeds_hold')
	updateDamageHold(r, 'released')
	assert.equal(code(() => updateDamageHold(r, 'captured', { actor: 'owner', reason: 'x', amount: 1 })), 'invalid_damage_hold')
})

test('arrival instructions require confirmation and both waivers', () => {
	const r = { status: 'confirmed', waivers: { required: 2, completed: ['a'] }, photoConsent: null }
	assert.equal(canReleaseArrivalInstructions(r), false)
	r.waivers.completed.push('b')
	assert.equal(canReleaseArrivalInstructions(r), true)
	assert.equal(canReleaseArrivalInstructions({ ...r, status: 'hold' }), false)
})

test('gift cards: unguessable codes, hashed storage, eligibility, balance, lockout', async () => {
	const c = generateCode()
	assert.ok(isWellFormed(c))
	assert.ok(!isWellFormed(c.slice(0, -1) + (c.endsWith('2') ? '3' : '2')))
	const store = new MemoryStore()
	assert.equal(await asyncCode(issueGiftCard(store, { amount: 299 })), 'payment_required')
	const { code: gc, card } = await issueGiftCard(store, { amount: 599, eligiblePackages: ['signature-evening', 'fire-and-ice'], paymentRef: 'pay_1' })
	assert.ok(!JSON.stringify([...store.giftCards.values()]).includes(gc)) // only the hash is stored
	assert.equal(await asyncCode(redeemGiftCard(store, { code: gc, packageId: 'boudoir-night', amountDue: 1199, clientKey: 'ip1' })), 'ineligible')
	const r1 = await redeemGiftCard(store, { code: gc.toLowerCase(), packageId: 'fire-and-ice', amountDue: 299, clientKey: 'ip1' })
	assert.deepEqual([r1.applied, r1.remaining], [299, 300])
	const r2 = await redeemGiftCard(store, { code: gc, packageId: 'signature-evening', amountDue: 599, clientKey: 'ip1' })
	assert.deepEqual([r2.applied, r2.remaining], [300, 0])
	assert.equal(await asyncCode(redeemGiftCard(store, { code: gc, packageId: 'fire-and-ice', amountDue: 299, clientKey: 'ip1' })), 'empty')
	for (let i = 0; i < 5; i++) await asyncCode(redeemGiftCard(store, { code: 'ED-AAAA-AAAA-AAAAA', packageId: 'fire-and-ice', amountDue: 1, clientKey: 'ip2' }))
	assert.equal(await asyncCode(redeemGiftCard(store, { code: gc, packageId: 'fire-and-ice', amountDue: 1, clientKey: 'ip2' })), 'locked')
	await voidGiftCard(store, hashCode(gc), { actor: 'owner', reason: 'chargeback' })
	assert.equal(card.status, 'void')
})

test('founding couples: limited by real reservations, never by estimates', async () => {
	const campaign = { ...campaigns.find((c) => c.id === 'founding-couples'), status: 'live', limit: 2 }
	const store = new MemoryStore()
	assert.equal(applicableCampaign(store, { ...campaign, status: 'draft' }, 'fire-and-ice', NOW), null)
	assert.equal(applicableCampaign(store, campaign, 'signature-evening', NOW), null)
	assert.equal(campaignRemaining(store, campaign, NOW), 2)
	const h = await createHold(store, ctx, { packageId: 'fire-and-ice', date: '2027-01-15', start: '15:00', guests }, { now: NOW, campaign: applicableCampaign(store, campaign, 'fire-and-ice', NOW) })
	assert.equal(h.price.total, 229)
	assert.equal(campaignRemaining(store, campaign, NOW), 1) // a live hold reserves a spot
	assert.equal(campaignRemaining(store, campaign, NOW + 11 * 60000), 2) // expired hold releases it
	await applyPaymentEvent(store, { type: 'payment.succeeded', reservationId: h.id, amount: 229, processorRef: 'f1' }, { verified: true, now: NOW })
	assert.equal(campaignRemaining(store, campaign, NOW + 11 * 60000), 1)
})

test('launch gates block any live booking or sales while unconfirmed', () => {
	const gates = readLaunchGates('ops/launch-readiness.json')
	assert.doesNotThrow(() => assertLaunchReady({ dateNights, packages, addOns, campaigns }, gates))
	assert.throws(() => assertLaunchReady({ dateNights: { ...dateNights, bookingMode: 'live' }, packages, addOns, campaigns }, gates), /launch gates are not confirmed/)
	assert.throws(() => assertLaunchReady({ dateNights, packages, addOns, campaigns: [{ id: 'gc', status: 'draft', salesEnabled: true }] }, gates))
	const allConfirmed = Object.fromEntries(Object.keys(gates).map((k) => [k, { confirmed: true, by: 'owner', date: '2027-01-05' }]))
	assert.doesNotThrow(() => assertLaunchReady({ dateNights: { ...dateNights, bookingMode: 'live' }, packages, addOns, campaigns }, allConfirmed))
})

test('reporting math', () => {
	const rs = [
		{ status: 'confirmed', packageId: 'fire-and-ice', price: { base: 299, addOnTotal: 75, total: 374 }, payment: { amountPaid: 374 } },
		{ status: 'completed', packageId: 'boudoir-night', collectionId: 'collection', campaignId: null, price: { base: 1599, addOnTotal: 0, total: 1599 }, payment: { amountPaid: 1599 } },
		{ status: 'refunded', packageId: 'fire-and-ice', price: { base: 299, addOnTotal: 0, total: 299 }, payment: { amountPaid: 299 } },
	]
	const s = revenueSummary(rs)
	assert.equal(s.gross, 299 + 75 + 1599)
	assert.equal(s.byPackage['boudoir-night:collection'], 1599)
	assert.equal(s.refunds, 299)
	assert.equal(occupancy(10, rs).rate, 0.2)
	assert.equal(contributionMargin(1000, { consumables: 100, processingFees: 30 }).contribution, 870)
})
