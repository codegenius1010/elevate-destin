// Request signing for the Elevate OS endpoint: HMAC-SHA256 over "<timestamp>.<raw body>".
import { createHmac, timingSafeEqual } from 'node:crypto'

export const MAX_AGE_S = 300
const digest = (secret, timestamp, raw) => createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex')
export const sign = (secret, raw, timestamp = Math.floor(Date.now() / 1000)) => ({ 'x-elevate-timestamp': String(timestamp), 'x-elevate-signature': `v1=${digest(secret, timestamp, raw)}` })

/** `secrets` is comma-separated, so an old and a new secret can both work while rotating. */
export function verify({ secrets, raw, timestamp, signature, now = Date.now() }) {
	const keys = String(secrets ?? '').split(',').map((s) => s.trim()).filter((s) => s.length >= 32)
	if (!keys.length || !/^\d{10}$/.test(timestamp ?? '') || !/^v1=[0-9a-f]{64}$/.test(signature ?? '')) return false
	if (Math.abs(now / 1000 - Number(timestamp)) > MAX_AGE_S) return false
	const given = Buffer.from(signature.slice(3), 'hex')
	return keys.map((k) => timingSafeEqual(Buffer.from(digest(k, timestamp, raw), 'hex'), given)).includes(true)
}
