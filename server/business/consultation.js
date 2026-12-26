// Business requests (consultation, website, growth audit): validation and delivery to GoHighLevel (GHL).
// All three use the same contact fields and workflow; the webhook's `formType` says which form it was.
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
import { PLAN_OPTIONS } from '../../src/content/catalog.js'
import { CONTACT_OPTIONS, HELP_OPTIONS, TEXT_CONSENT } from '../../src/content/consultation.js'
import { createGhl } from '../ghl.js'
import { cleanCommon, EMAIL, isSpam, str, toLink, UTM_KEYS } from '../submission.js'

export { createRateLimiter, toLink } from '../submission.js'

const HELP = Object.fromEntries(HELP_OPTIONS.map((o) => [o.value, o.label]))
const CONTACT = Object.fromEntries(CONTACT_OPTIONS.map((o) => [o.value, o.label]))
const PLANS = Object.fromEntries(PLAN_OPTIONS.map((o) => [o.value, o.label]))
/** The form's name on the website, and what it's called in GHL. */
export const INTENTS = {
	consultation: { formType: 'business-consultation', title: 'Business consultation', tag: 'consultation-request' },
	website: { formType: 'website-request', title: 'Website request', tag: 'website-request' },
	audit: { formType: 'growth-audit', title: 'Growth audit request', tag: 'growth-audit-request' },
}

/**
 * Validates and cleans a submission. Returns { ok: true, lead } or { ok: false, status, error }.
 * `spam: true` means the request looked automated: respond as if it succeeded, but deliver nothing.
 */
export function cleanConsultation(body, { now = Date.now() } = {}) {
	if (!body || typeof body !== 'object') return { ok: false, status: 400, error: 'invalid-body' }
	if (isSpam(body)) return { ok: false, status: 200, spam: true }

	const intent = body.form === undefined ? 'consultation' : str(body.form, 20)
	if (!Object.hasOwn(INTENTS, intent)) return { ok: false, status: 422, error: 'invalid: form' }
	const common = cleanCommon(body, now)
	const phoneText = str(body.phone, 30)
	const digits = phoneText.replace(/\D/g, '')
	const services = Array.isArray(body.services) ? [...new Set(body.services)] : []
	const plan = str(body.plan, 40)
	const contactMethod = str(body.contactMethod, 10)
	const wantsText = contactMethod === 'text'

	const errors = []
	if (!common.fullName) errors.push('fullName')
	if (!common.businessName) errors.push('businessName')
	if (!EMAIL.test(common.email)) errors.push('email')
	if (phoneText ? !/^1?\d{10}$/.test(digits) : ['phone', 'text'].includes(contactMethod)) errors.push('phone')
	if (intent === 'website' && !Object.hasOwn(PLANS, plan)) errors.push('plan')
	if (intent === 'consultation' && (!services.length || !services.every((s) => typeof s === 'string' && Object.hasOwn(HELP, s)))) errors.push('services')
	if (!Object.hasOwn(CONTACT, contactMethod)) errors.push('contactMethod')
	if (wantsText && body.textConsent !== true) errors.push('textConsent')
	if (errors.length) return { ok: false, status: 422, error: `invalid: ${errors.join(', ')}` }

	const wanted = { consultation: () => services.map((s) => HELP[s]), website: () => [`Website plan: ${PLANS[plan]}`], audit: () => ['Free growth audit'] }
	return {
		ok: true,
		lead: {
			...common,
			intent,
			plan: intent === 'website' ? plan : '',
			phone: digits ? `+1${digits.slice(-10)}` : '',
			website: str(body.website, 200),
			services: wanted[intent](),
			problem: str(body.problem, 2000),
			contactMethod: CONTACT[contactMethod],
			// Consent counts only when text was chosen and the box was ticked for this request.
			textConsent: wantsText && body.textConsent === true,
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
		`${INTENTS[lead.intent].title} (from the website)`,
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
		`Referral code: ${lead.ref || 'none'}`,
		`UTM: ${Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(', ') || 'none'}`,
		`Submitted: ${lead.submittedAt}`,
	].join('\n')
}

/** What the workflow receives. Flat keys without spaces, as GHL's Inbound Webhook trigger requires. */
export function webhookPayload(lead, { contactId, test }) {
	return {
		formType: INTENTS[lead.intent].formType,
		eventId: lead.eventId, // the same if a submission is retried, so the workflow or Elevate OS can skip repeats
		contactId,
		firstName: lead.firstName,
		lastName: lead.lastName,
		email: lead.email,
		phone: lead.phone,
		businessName: lead.businessName,
		website: lead.website,
		services: lead.services.join(', '),
		plan: lead.plan,
		biggestProblem: lead.problem || 'Not given',
		preferredContact: lead.contactMethod,
		textConsent: lead.textConsent ? 'Yes' : 'No',
		ref: lead.ref,
		page: lead.page,
		...Object.fromEntries(UTM_KEYS.map((k) => [k, lead.utm[k] ?? ''])),
		submittedAt: lead.submittedAt,
		test: test ? 'Yes' : 'No',
	}
}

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
	const ghl = createGhl(token, fetchImpl)

	// Look the fields up by name, so no IDs need to be copied into the code.
	const list = await ghl.call('fields', 'GET', `/locations/${encodeURIComponent(locationId)}/customFields?model=contact`)
	const ids = new Map((list?.customFields ?? []).map((f) => [String(f.name).trim().toLowerCase(), f.id]))
	const values = Object.entries(customFieldValues(lead)).map(([name, fieldValue]) => ({ name, id: ids.get(name.toLowerCase()), fieldValue }))
	const missing = values.filter((v) => !v.id).map((v) => v.name)
	// Without this field an old "Yes" would stay on the contact, and the workflow could text someone who didn't agree.
	if (missing.includes(CONSENT_FIELD)) throw new Error('ghl-consent-field-missing')
	if (missing.length) console.error(`consultation: create these GHL custom fields: ${missing.join(', ')}`)

	const website = toLink(lead.website)
	// Blank answers are left out so they don't erase what's on file. `tags` is left out because upsert
	// would replace the contact's existing tags. DND is never sent, so an earlier STOP always stands.
	const id = await ghl.upsert({
		locationId,
		firstName: lead.firstName,
		...(lead.lastName ? { lastName: lead.lastName } : {}),
		name: lead.fullName,
		email: lead.email,
		...(lead.phone ? { phone: lead.phone } : {}),
		companyName: lead.businessName,
		...(website ? { website } : {}),
		source: `Website: ${INTENTS[lead.intent].title}`,
		customFields: values.filter((v) => v.id).map(({ id, fieldValue }) => ({ id, fieldValue })),
	})
	await ghl.tagAndNote(id, ['elevate-business', INTENTS[lead.intent].tag, ...(test ? ['test'] : [])], consultationNote(lead))
	// Last, because this starts the workflow.
	await ghl.webhook(webhookUrl, webhookPayload(lead, { contactId: id, test }))
}
