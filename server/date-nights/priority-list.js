// Date Nights priority list: server-side validation and delivery to GoHighLevel (LeadConnector).
// Used by the Vercel function api/priority-list.js. Pure functions are exported for tests.
//
// Delivery, chosen by environment variables (server-only; never prefix these with VITE_):
//   GHL_API_TOKEN + GHL_LOCATION_ID  → upserts the contact through the LeadConnector API (Private
//                                      Integration token with contacts.write), adds tags, and
//                                      attaches a note with the request details.  (recommended)
//   GHL_WEBHOOK_URL                  → posts the cleaned submission to a GHL workflow's Inbound
//                                      Webhook trigger instead.
// Joining the list is not a reservation. Nothing here creates a booking or takes payment.

export const PACKAGES = { 'fire-and-ice': 'Fire & Ice Ritual', 'signature-evening': 'Signature Evening', 'gift-card': 'A gift card', 'not-sure': 'Not sure yet' }
export const OCCASIONS = { anniversary: 'Anniversary', birthday: 'Birthday', vacation: 'Vacation night', locals: 'Locals’ night out', valentines: 'Valentine’s Day', proposal: 'Proposal', 'just-because': 'Just because', other: 'Something else' }
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'landing_page']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const MIN_FILL_MS = 2500

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Today's date on the Emerald Coast (YYYY-MM-DD). */
const localToday = (now) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date(now))

/**
 * Validates and cleans a submission. Returns { ok: true, lead } or { ok: false, status, error }.
 * `spam: true` means the request looked automated: respond as if it succeeded, but deliver nothing.
 */
export function cleanSubmission(body, { now = Date.now() } = {}) {
	if (!body || typeof body !== 'object') return { ok: false, status: 400, error: 'invalid-body' }
	if (str(body._hp, 200) || (Number(body._elapsedMs) || 0) < MIN_FILL_MS) return { ok: false, status: 200, spam: true }

	const fullName = str(body.fullName, 120)
	const email = str(body.email, 200).toLowerCase()
	const digits = str(body.phone, 30).replace(/\D/g, '')
	const pkg = str(body.interest, 40)
	const preferredDate = str(body.preferredDate, 10)
	const occasion = str(body.occasion, 40)

	const errors = []
	if (!fullName) errors.push('fullName')
	if (!EMAIL.test(email)) errors.push('email')
	if (digits && !(digits.length === 10 || (digits.length === 11 && digits.startsWith('1')))) errors.push('phone')
	if (!PACKAGES[pkg]) errors.push('interest')
	if (preferredDate && (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) || preferredDate < localToday(now))) errors.push('preferredDate')
	if (occasion && !OCCASIONS[occasion]) errors.push('occasion')
	if (body.over21 !== true) errors.push('over21')
	if (body.consent !== true) errors.push('consent')
	if (errors.length) return { ok: false, status: 422, error: `invalid: ${errors.join(', ')}` }

	const utmIn = body.utm && typeof body.utm === 'object' ? body.utm : {}
	const utm = Object.fromEntries(UTM_KEYS.map((k) => [k, str(utmIn[k], 100)]).filter(([, v]) => v))
	const [firstName, ...rest] = fullName.split(/\s+/)
	return {
		ok: true,
		lead: {
			fullName, firstName, lastName: rest.join(' '), email,
			phone: digits ? `+1${digits.slice(-10)}` : '',
			package: pkg, packageLabel: PACKAGES[pkg],
			preferredDate, occasion, occasionLabel: OCCASIONS[occasion] ?? '',
			over21: true,
			contactConsent: true,
			marketingOptIn: body.marketingOptIn === true, // separate, unchecked by default, never required
			page: str(body.page, 200),
			utm,
			submittedAt: new Date(now).toISOString(),
		},
	}
}

/** Tags keep Date Nights leads in their own segment, apart from other Elevate Destin lists. */
export function leadTags(lead) {
	return [
		'date-nights-priority',
		`dn-package-${lead.package}`,
		...(lead.occasion ? [`dn-occasion-${lead.occasion}`] : []),
		...(lead.marketingOptIn ? ['dn-marketing-opt-in'] : []),
		...(lead.utm.utm_campaign ? [`utm-${lead.utm.utm_campaign.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`] : []),
	]
}

export function leadNote(lead) {
	return [
		'Elevate Date Nights priority list (not a reservation; nothing paid)',
		`Experience: ${lead.packageLabel}`,
		`Preferred date: ${lead.preferredDate || 'not given'}`,
		`Occasion: ${lead.occasionLabel || 'not given'}`,
		`Confirmed 21+: yes`,
		`Contact about availability: yes`,
		`Marketing emails: ${lead.marketingOptIn ? 'opted in' : 'not opted in'}`,
		`Page: ${lead.page || 'unknown'}`,
		`UTM: ${Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(', ') || 'none'}`,
		`Submitted: ${lead.submittedAt}`,
	].join('\n')
}

const GHL_API = 'https://services.leadconnectorhq.com'

/** Sends a cleaned lead to GoHighLevel. Throws on failure so the visitor sees the error state. */
export async function deliverLead(lead, env = process.env, fetchImpl = fetch) {
	if (env.GHL_API_TOKEN && env.GHL_LOCATION_ID) {
		const headers = { Authorization: `Bearer ${env.GHL_API_TOKEN}`, Version: '2021-07-28', 'Content-Type': 'application/json', Accept: 'application/json' }
		const res = await fetchImpl(`${GHL_API}/contacts/upsert`, {
			method: 'POST', headers,
			body: JSON.stringify({
				locationId: env.GHL_LOCATION_ID,
				firstName: lead.firstName, lastName: lead.lastName, name: lead.fullName, email: lead.email,
				...(lead.phone ? { phone: lead.phone } : {}),
				source: 'Website: Date Nights priority list',
				// No `tags` here: upsert would replace the contact's existing tags, such as those from a business request.
			}),
		})
		if (!res.ok) throw new Error(`ghl-upsert-${res.status}`)
		const data = await res.json().catch(() => ({}))
		const id = data?.contact?.id
		if (!id) throw new Error('ghl-upsert-no-contact')
		const contact = `${GHL_API}/contacts/${encodeURIComponent(id)}`
		// Tags put the contact in the Date Nights segment, so the sign-up isn't complete without them.
		const tagged = await fetchImpl(`${contact}/tags`, { method: 'POST', headers, body: JSON.stringify({ tags: leadTags(lead) }) })
		if (!tagged.ok) throw new Error(`ghl-tags-${tagged.status}`)
		// The sign-up is saved at this point; a failed note is logged, not shown to the visitor.
		const note = await fetchImpl(`${contact}/notes`, { method: 'POST', headers, body: JSON.stringify({ body: leadNote(lead) }) })
		if (!note.ok) console.error(`priority-list: note failed with status ${note.status}`)
		return 'api'
	}
	if (env.GHL_WEBHOOK_URL) {
		const res = await fetchImpl(env.GHL_WEBHOOK_URL, {
			method: 'POST', headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...lead, ...lead.utm, utm: undefined, tags: leadTags(lead).join(','), note: leadNote(lead), source: 'Website: Date Nights priority list' }),
		})
		if (!res.ok) throw new Error(`ghl-webhook-${res.status}`)
		return 'webhook'
	}
	throw new Error('not-configured')
}
