// Vercel serverless function: POST /api/priority-list
// Receives the Date Nights priority list form, validates it again on the server, and delivers it to
// GoHighLevel. Secrets live only in Vercel environment variables (see .env.example and
// server/date-nights/priority-list.js). Joining the list is not a reservation and takes no payment.
import { cleanSubmission, deliverLead } from '../server/date-nights/priority-list.js'

const ALLOWED_HOSTS = new Set(['www.elevatedestin.com', 'elevatedestin.com', 'localhost:5173', 'localhost:4173'])
const MAX_BYTES = 8_000

export default async function handler(req, res) {
	res.setHeader('Cache-Control', 'no-store')
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST')
		return res.status(405).json({ success: false, error: 'method-not-allowed' })
	}
	// Only accept submissions sent from our own pages (or Vercel preview deployments).
	const origin = req.headers.origin ? new URL(req.headers.origin).host : ''
	if (origin && !ALLOWED_HOSTS.has(origin) && !origin.endsWith('.vercel.app')) return res.status(403).json({ success: false, error: 'forbidden' })
	if (!String(req.headers['content-type'] || '').includes('application/json')) return res.status(415).json({ success: false, error: 'json-only' })
	if (Number(req.headers['content-length'] || 0) > MAX_BYTES) return res.status(413).json({ success: false, error: 'too-large' })

	let body = req.body
	if (typeof body === 'string') { try { body = JSON.parse(body) } catch { body = null } }
	const result = cleanSubmission(body)
	// Looks automated: answer like a success so bots learn nothing, and deliver nothing.
	if (result.spam) return res.status(200).json({ success: true })
	if (!result.ok) return res.status(result.status).json({ success: false, error: result.error })

	try {
		await deliverLead(result.lead)
		return res.status(200).json({ success: true })
	} catch (e) {
		// Never log the lead itself (names, emails, phone numbers).
		console.error(`priority-list: delivery failed (${e.message})`)
		return res.status(e.message === 'not-configured' ? 503 : 502).json({ success: false, error: 'delivery-failed' })
	}
}
