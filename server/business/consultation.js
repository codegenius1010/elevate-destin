// Business consultation requests: server-side validation and delivery to GoHighLevel (GHL).
// Used by the Vercel function api/consultation.js. Pure functions are exported for tests.
//
// Server-only environment variables (never prefix these with VITE_):
//   GHL_PRIVATE_TOKEN         Private Integration token from the Elevate Business sub-account, with
//                             contacts.write and locations/customFields.readonly
//   GHL_LOCATION_ID           the Elevate Business sub-account ID (Date Nights uses the same one)
//   GHL_BUSINESS_WEBHOOK_URL  the Inbound Webhook URL of the "Business: new request" workflow. Treat it as a
//                             secret: anyone who has it can start the workflow.
//
// The contact is saved through the API first, then the webhook starts the workflow. A webhook only confirms
// that GHL received the request, so relying on it alone could lose a lead if the workflow is off.
//
// API reference: https://github.com/GoHighLevel/highlevel-api-docs (apps/contacts.json, apps/locations.json)
import { CONTACT_OPTIONS, HELP_OPTIONS, TEXT_CONSENT } from '../../src/content/consultation.js'

const HELP = Object.fromEntries(HELP_OPTIONS.map((o) => [o.value, o.label]))
const CONTACT = Object.fromEntries(CONTACT_OPTIONS.map((o) => [o.value, o.label]))
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const MIN_FILL_MS = 2500

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** "@handle" and bare domains become links GHL can open. Anything else is kept in the note only. */
export function toLink(value) {
	if (/^@[\w.]{1,30}$/.test(value)) return `https://www.instagram.com/${value.slice(1)}/`
	if (/^https?:\/\/[\w-]+(\.[\w-]+)+(:\d+)?([/?#]\S*)?$/i.test(value)) return value
	if (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(value)) return `https://${value}`
	return ''
}

/**
 * Validates and cleans a submission. Returns { ok: true, lead } or { ok: false, status, error }.
 * `spam: true` means the request looked automated: respond as if it succeeded, but deliver nothing.
 */
export function cleanConsultation(body, { now = Date.now() } = {}) {
	if (!body || typeof body !== 'object') return { ok: false, status: 400, error: 'invalid-body' }
	if (str(body._hp, 200) || (Number(body._elapsedMs) || 0) < MIN_FILL_MS) return { ok: false, status: 200, spam: true }

	const fullName = str(body.fullName, 120)
	const businessName = str(body.businessName, 120)
	const email = str(body.email, 200).toLowerCase()
	const phoneText = str(body.phone, 30)
	const digits = phoneText.replace(/\D/g, '')
	const services = Array.isArray(body.services) ? [...new Set(body.services)] : []
	const contactMethod = str(body.contactMethod, 10)
	const wantsText = contactMethod === 'text'

	const errors = []
	if (!fullName) errors.push('fullName')
	if (!businessName) errors.push('businessName')
	if (!EMAIL.test(email)) errors.push('email')
	if (phoneText ? !/^1?\d{10}$/.test(digits) : ['phone', 'text'].includes(contactMethod)) errors.push('phone')
	if (!services.length || !services.every((s) => typeof s === 'string' && Object.hasOwn(HELP, s))) errors.push('services')
	if (!Object.hasOwn(CONTACT, contactMethod)) errors.push('contactMethod')
	if (wantsText && body.textConsent !== true) errors.push('textConsent')
	if (errors.length) return { ok: false, status: 422, error: `invalid: ${errors.join(', ')}` }

	const utmIn = body.utm && typeof body.utm === 'object' ? body.utm : {}
	const page = str(body.page, 200)
	const [firstName, ...rest] = fullName.split(/\s+/)
	return {
		ok: true,
		lead: {
			fullName, firstName, lastName: rest.join(' '), businessName, email,
			phone: digits ? `+1${digits.slice(-10)}` : '',
			website: str(body.website, 200),
			services: services.map((s) => HELP[s]),
			problem: str(body.problem, 2000),
			contactMethod: CONTACT[contactMethod],
			// Consent counts only when text was chosen and the box was ticked for this request.
			textConsent: wantsText && body.textConsent === true,
			page: page.startsWith('/') ? `https://www.elevatedestin.com${page}` : '',
			utm: Object.fromEntries(UTM_KEYS.map((k) => [k, str(utmIn[k], 100)]).filter(([, v]) => v)),
			submittedAt: new Date(now).toISOString(),
		},
	}
}

export const CONSENT_FIELD = 'Business Text Consent'

/** Values for the GHL custom fields, keyed by the exact field names created in GHL. */
export function customFieldValues(lead) {
	const hasUtm = Object.keys(lead.utm).length > 0
	return {
		'Business Services Wanted': lead.services.join(', '),
		// Written every time, so an alert never shows an answer left over from an earlier request.
		'Business Biggest Problem': lead.problem || 'Not given',
		'Business Preferred Contact': lead.contactMethod,
		'Business Request Page': lead.page || 'Unknown',
		[CONSENT_FIELD]: lead.textConsent ? 'Yes' : 'No',
		'Business Text Consent Date': lead.submittedAt,
		'Business Text Consent Wording': lead.textConsent ? TEXT_CONSENT : 'No consent given with this request',
		// All five together, so values from two campaigns are never mixed.
		...(hasUtm ? Object.fromEntries(UTM_KEYS.map((k) => [`Business UTM ${k[4].toUpperCase()}${k.slice(5)}`, lead.utm[k] || 'none'])) : {}),
	}
}

/** A permanent record of this request. Custom fields show only the latest one. */
export function consultationNote(lead) {
	return [
		'Business consultation request (website)',
		`Name: ${lead.fullName}`,
		`Business: ${lead.businessName}`,
		`Email: ${lead.email}`,
		`Phone: ${lead.phone || 'not given'}`,
		`Website or Instagram: ${lead.website || 'not given'}`,
		`Wants help with: ${lead.services.join(', ')}`,
		`Biggest problem: ${lead.problem || 'not given'}`,
		`Best way to reach them: ${lead.contactMethod}`,
		`Texting consent: ${lead.textConsent ? `yes. Wording shown: "${TEXT_CONSENT}"` : 'no'}`,
		`Page: ${lead.page || 'unknown'}`,
		`UTM: ${Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(', ') || 'none'}`,
		`Submitted: ${lead.submittedAt}`,
	].join('\n')
}

/** What the workflow receives. Flat keys without spaces, as GHL's Inbound Webhook trigger requires. */
export function webhookPayload(lead, { contactId, test }) {
	return {
		formType: 'business-consultation',
		contactId,
		firstName: lead.firstName,
		lastName: lead.lastName,
		email: lead.email,
		phone: lead.phone,
		businessName: lead.businessName,
		website: lead.website,
		services: lead.services.join(', '),
		biggestProblem: lead.problem || 'Not given',
		preferredContact: lead.contactMethod,
		textConsent: lead.textConsent ? 'Yes' : 'No',
		page: lead.page,
		...Object.fromEntries(UTM_KEYS.map((k) => [k, lead.utm[k] ?? ''])),
		submittedAt: lead.submittedAt,
		test: test ? 'Yes' : 'No',
	}
}

const GHL_API = 'https://services.leadconnectorhq.com'
const TIMEOUT_MS = 6000

/**
 * Saves a cleaned lead to GHL. Throws unless every step worked, so the visitor never sees a false
 * success. Error messages contain only the step and status, never the visitor's details.
 */
export async function deliverConsultation(lead, env = process.env, fetchImpl = fetch) {
	const token = env.GHL_PRIVATE_TOKEN
	const locationId = env.GHL_LOCATION_ID
	const webhookUrl = env.GHL_BUSINESS_WEBHOOK_URL
	if (!token || !locationId || !webhookUrl) throw new Error('not-configured')
	const test = env.VERCEL_ENV !== 'production'
	const apiHeaders = { Authorization: `Bearer ${token}`, Version: '2021-07-28', 'Content-Type': 'application/json', Accept: 'application/json' }

	/** One GHL call. Timeouts, network errors, 429 and 5xx are retried once; other errors won't fix themselves. */
	const request = async (step, method, url, headers, body) => {
		for (let attempt = 1; ; attempt++) {
			let reason
			let retry = true
			try {
				const res = await fetchImpl(url, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(TIMEOUT_MS) })
				if (res.ok) return await res.json().catch(() => ({}))
				reason = res.status
				retry = res.status === 429 || res.status >= 500
			} catch (e) {
				reason = e.name === 'TimeoutError' ? 'timeout' : 'network'
			}
			if (!retry || attempt === 2) throw new Error(`ghl-${step}-${reason}`)
		}
	}

	const call = (step, method, path, body) => request(step, method, `${GHL_API}${path}`, apiHeaders, body)

	// Look the fields up by name, so no IDs need to be copied into the code.
	const list = await call('fields', 'GET', `/locations/${encodeURIComponent(locationId)}/customFields?model=contact`)
	const ids = new Map((list?.customFields ?? []).map((f) => [String(f.name).trim().toLowerCase(), f.id]))
	const values = Object.entries(customFieldValues(lead)).map(([name, fieldValue]) => ({ name, id: ids.get(name.toLowerCase()), fieldValue }))
	const missing = values.filter((v) => !v.id).map((v) => v.name)
	// Without this field an old "Yes" would stay on the contact, and the workflow could text someone who didn't agree.
	if (missing.includes(CONSENT_FIELD)) throw new Error('ghl-consent-field-missing')
	if (missing.length) console.error(`consultation: create these GHL custom fields: ${missing.join(', ')}`)

	const website = toLink(lead.website)
	// Blank answers are left out so they don't erase what's on file. `tags` is left out because upsert
	// would replace the contact's existing tags. DND is never sent, so an earlier STOP always stands.
	const saved = await call('upsert', 'POST', '/contacts/upsert', {
		locationId,
		firstName: lead.firstName,
		...(lead.lastName ? { lastName: lead.lastName } : {}),
		name: lead.fullName,
		email: lead.email,
		...(lead.phone ? { phone: lead.phone } : {}),
		companyName: lead.businessName,
		...(website ? { website } : {}),
		source: 'Website: Business consultation',
		customFields: values.filter((v) => v.id).map(({ id, fieldValue }) => ({ id, fieldValue })),
	})
	const id = saved?.contact?.id
	if (!id) throw new Error('ghl-upsert-no-contact')

	const contact = `/contacts/${encodeURIComponent(id)}`
	await call('tags', 'POST', `${contact}/tags`, { tags: ['elevate-business', 'consultation-request', ...(test ? ['test'] : [])] })
	await call('note', 'POST', `${contact}/notes`, { body: consultationNote(lead) })
	// Last, because this starts the workflow. The API token is never sent to the webhook.
	await request('webhook', 'POST', webhookUrl, { 'Content-Type': 'application/json' }, webhookPayload(lead, { contactId: id, test }))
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
