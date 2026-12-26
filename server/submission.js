// Helpers shared by the website's form functions: cleaning, spam checks, rate limiting, and the HTTP handler.
import { randomUUID } from 'node:crypto'

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const MIN_FILL_MS = 2500
const REF = /^[A-Za-z0-9_-]{6,64}$/
const EVENT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
export const isSpam = (body) => Boolean(str(body._hp, 200)) || (Number(body._elapsedMs) || 0) < MIN_FILL_MS

/** "@handle" and bare domains become links GHL can open. Anything else is kept in the note only. */
export function toLink(value) {
	if (/^@[\w.]{1,30}$/.test(value)) return `https://www.instagram.com/${value.slice(1)}/`
	if (/^https?:\/\/[\w-]+(\.[\w-]+)+(:\d+)?([/?#]\S*)?$/i.test(value)) return value
	if (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(value)) return `https://${value}`
	return ''
}

/** Details every form sends: name parts, page, campaign tags, referral code, and an ID that survives retries. */
export function cleanCommon(body, now = Date.now()) {
	const fullName = str(body.fullName, 120)
	const [firstName, ...rest] = fullName.split(/\s+/)
	const utmIn = body.utm && typeof body.utm === 'object' ? body.utm : {}
	const page = str(body.page, 200)
	const ref = str(body.ref, 80)
	const eventId = str(body.submissionId, 40).toLowerCase()
	return {
		fullName, firstName, lastName: rest.join(' '),
		businessName: str(body.businessName, 120),
		email: str(body.email, 200).toLowerCase(),
		page: page.startsWith('/') ? `https://www.elevatedestin.com${page}` : '',
		utm: Object.fromEntries(UTM_KEYS.map((k) => [k, str(utmIn[k], 100)]).filter(([, v]) => v)),
		// Attribution only. A code in a link never proves who someone is, or that they agreed to anything.
		ref: REF.test(ref) ? ref : '',
		eventId: EVENT_ID.test(eventId) ? eventId : randomUUID(),
		submittedAt: new Date(now).toISOString(),
	}
}

/**
 * Simple per-visitor limit. Each running copy of the function counts separately, so this slows abuse
 * but isn't a hard cap; add a Vercel Firewall rate limit rule for that.
 */
export function createRateLimiter({ max = 5, windowMs = 10 * 60_000 } = {}) {
	const hits = new Map()
	return (key, now = Date.now()) => {
		if (hits.size > 1000) for (const [k, times] of hits) if (now - times.at(-1) > windowMs) hits.delete(k)
		const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
		if (recent.length >= max) return false
		hits.set(key, [...recent, now])
		return true
	}
}

const ALLOWED_HOSTS = new Set(['www.elevatedestin.com', 'elevatedestin.com', 'localhost:5173', 'localhost:4173'])
const hostOf = (origin) => { try { return new URL(origin).host } catch { return 'invalid' } }

/** Builds a Vercel function: checks the request, cleans it with `clean`, and passes it to `deliver`. */
export function createFormHandler({ name, clean, deliver, maxBytes = 12_000 }) {
	const allow = createRateLimiter()
	const delivered = new Map() // best effort: a repeat of a finished submission isn't sent twice
	return async function handler(req, res) {
		res.setHeader('Cache-Control', 'no-store')
		if (req.method !== 'POST') {
			res.setHeader('Allow', 'POST')
			return res.status(405).json({ success: false, error: 'method-not-allowed' })
		}
		// Only accept submissions sent from our own pages (or Vercel preview deployments).
		const host = req.headers.origin ? hostOf(req.headers.origin) : ''
		if (host && !ALLOWED_HOSTS.has(host) && !host.endsWith('.vercel.app')) return res.status(403).json({ success: false, error: 'forbidden' })
		if (!String(req.headers['content-type'] || '').includes('application/json')) return res.status(415).json({ success: false, error: 'json-only' })
		if (Number(req.headers['content-length'] || 0) > maxBytes) return res.status(413).json({ success: false, error: 'too-large' })

		let body
		try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body } catch { body = null }
		const result = clean(body)
		// Looks automated: answer like a success so bots learn nothing, and deliver nothing.
		if (result.spam) return res.status(200).json({ success: true })
		if (!result.ok) return res.status(result.status).json({ success: false, error: result.error })

		const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim()
		const { eventId } = result.lead
		if (delivered.has(eventId)) return res.status(200).json({ success: true })
		if (!allow(ip)) return res.status(429).json({ success: false, error: 'too-many-requests' })
		try {
			await deliver(result.lead)
			if (delivered.size > 500) delivered.clear()
			delivered.set(eventId, true)
			return res.status(200).json({ success: true })
		} catch (e) {
			// Never log the lead itself (names, emails, phone numbers).
			console.error(`${name}: delivery failed (${e.message})`)
			return res.status(e.message === 'not-configured' ? 503 : 502).json({ success: false, error: 'delivery-failed' })
		}
	}
}
