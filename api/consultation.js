// Vercel serverless function: POST /api/consultation
// Receives the /business/ consultation form, validates it again on the server, and saves it to
// GoHighLevel. Secrets live only in Vercel environment variables (see .env.example and
// server/business/consultation.js).
import { cleanConsultation, createRateLimiter, deliverConsultation } from '../server/business/consultation.js'

const ALLOWED_HOSTS = new Set(['www.elevatedestin.com', 'elevatedestin.com', 'localhost:5173', 'localhost:4173'])
const MAX_BYTES = 12_000
const allow = createRateLimiter()

const hostOf = (origin) => { try { return new URL(origin).host } catch { return 'invalid' } }

export default async function handler(req, res) {
	res.setHeader('Cache-Control', 'no-store')
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST')
		return res.status(405).json({ success: false, error: 'method-not-allowed' })
	}
	// Only accept submissions sent from our own pages (or Vercel preview deployments).
	const host = req.headers.origin ? hostOf(req.headers.origin) : ''
	if (host && !ALLOWED_HOSTS.has(host) && !host.endsWith('.vercel.app')) return res.status(403).json({ success: false, error: 'forbidden' })
	if (!String(req.headers['content-type'] || '').includes('application/json')) return res.status(415).json({ success: false, error: 'json-only' })
	if (Number(req.headers['content-length'] || 0) > MAX_BYTES) return res.status(413).json({ success: false, error: 'too-large' })

	let body
	try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body } catch { body = null }
	const result = cleanConsultation(body)
	// Looks automated: answer like a success so bots learn nothing, and deliver nothing.
	if (result.spam) return res.status(200).json({ success: true })
	if (!result.ok) return res.status(result.status).json({ success: false, error: result.error })

	const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim()
	if (!allow(ip)) return res.status(429).json({ success: false, error: 'too-many-requests' })

	try {
		await deliverConsultation(result.lead)
		return res.status(200).json({ success: true })
	} catch (e) {
		// Never log the lead itself (names, emails, phone numbers).
		console.error(`consultation: delivery failed (${e.message})`)
		return res.status(e.message === 'not-configured' ? 503 : 502).json({ success: false, error: 'delivery-failed' })
	}
}
