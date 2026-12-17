// Gift cards: unguessable codes, hashed at rest, balance tracking, eligibility, and lockout on repeated failures.
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { BookingError } from './rules.js'

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ' // no 0/O/1/I
const MAX_FAILED_ATTEMPTS = 5

export const hashCode = (code) => createHash('sha256').update(normalizeCode(code)).digest('hex')
export const normalizeCode = (code) => String(code).toUpperCase().replace(/[^A-Z0-9]/g, '')

/** ED-XXXX-XXXX-XXXX: 12 random characters (60 bits) plus a check character. */
export function generateCode() {
	const bytes = randomBytes(12)
	const body = [...bytes].map((b) => ALPHABET[b % 32]).join('')
	const check = ALPHABET[[...body].reduce((n, c, i) => n + ALPHABET.indexOf(c) * (i + 1), 0) % 32]
	return `ED-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}${check}`
}

export function isWellFormed(code) {
	const n = normalizeCode(code)
	if (!/^ED[2-9A-HJ-NP-Z]{13}$/.test(n)) return false
	const body = n.slice(2, 14)
	return ALPHABET[[...body].reduce((s, c, i) => s + ALPHABET.indexOf(c) * (i + 1), 0) % 32] === n[14]
}

/** Issue a card after a verified payment. Returns the plain code once; only the hash is stored. */
export function issueGiftCard(store, { amount, eligiblePackages, purchaser, recipient, message, paymentRef }) {
	return store.transaction((s) => {
		if (!paymentRef) throw new BookingError('payment_required', 'Gift cards are issued only after confirmed payment.')
		const code = generateCode()
		const card = { id: randomUUID(), codeHash: hashCode(code), last4: code.slice(-4), amount, balance: amount, eligiblePackages, purchaser, recipient, message: message?.slice(0, 500) ?? null, status: 'active', paymentRef, redemptions: [], createdAt: Date.now() }
		s.giftCards.set(card.codeHash, card)
		return { card, code }
	})
}

/** Redeem against a reservation total. Applies the lesser of balance and total. */
export function redeemGiftCard(store, { code, packageId, amountDue, reservationId, clientKey }) {
	return store.transaction((s) => {
		s.failedRedemptions ??= new Map()
		const fails = s.failedRedemptions.get(clientKey) ?? 0
		if (fails >= MAX_FAILED_ATTEMPTS) throw new BookingError('locked', 'Too many attempts. Please contact us.')
		const card = isWellFormed(code) ? s.giftCards.get(hashCode(code)) : null
		if (!card || card.status !== 'active') {
			s.failedRedemptions.set(clientKey, fails + 1)
			throw new BookingError('invalid_code', 'That gift card code is not valid.')
		}
		if (card.eligiblePackages && !card.eligiblePackages.includes(packageId)) throw new BookingError('ineligible', 'This gift card cannot be used for that experience.')
		if (card.balance <= 0) throw new BookingError('empty', 'This gift card has no remaining balance.')
		const applied = Math.min(card.balance, amountDue)
		card.balance -= applied
		card.redemptions.push({ reservationId, amount: applied, at: Date.now() })
		return { applied, remaining: card.balance, cardId: card.id }
	})
}

export function voidGiftCard(store, codeHash, { actor, reason }) {
	return store.transaction((s) => {
		const card = s.giftCards.get(codeHash)
		if (!card) throw new BookingError('not_found', 'Gift card not found.')
		if (!actor || !reason) throw new BookingError('reason_required', 'Voiding requires an admin and a reason.')
		card.status = 'void'
		card.voided = { actor, reason, at: Date.now() }
		return card
	})
}
