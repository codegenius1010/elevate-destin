// Podcast guest applications: validation and delivery to GoHighLevel. Used by api/podcast-guest.js.
// Editorial only: never adds a business tag, starts the business workflow, or opens a sales opportunity.
//
// Server-only environment variables (never prefix these with VITE_):
//   GHL_PRIVATE_TOKEN, GHL_LOCATION_ID  the same ones the business forms use
//   GHL_PODCAST_WEBHOOK_URL             Inbound Webhook URL of the "Podcast: new application" workflow
import { spotlightCategories } from '../../src/content/businesses.js'
import { createGhl } from '../ghl.js'
import { cleanCommon, EMAIL, isSpam, str, toLink, UTM_KEYS } from '../submission.js'

const CATEGORY = { ...Object.fromEntries(spotlightCategories.map((c) => [c.id, c.label])), other: 'Other' }

export function cleanGuest(body, { now = Date.now() } = {}) {
	if (!body || typeof body !== 'object') return { ok: false, status: 400, error: 'invalid-body' }
	if (isSpam(body)) return { ok: false, status: 200, spam: true }
	const common = cleanCommon(body, now)
	const category = str(body.category, 40)
	const location = str(body.location, 120)
	const story = str(body.story, 1500)
	const phoneText = str(body.phone, 30)
	const digits = phoneText.replace(/\D/g, '')
	const errors = []
	if (!common.fullName) errors.push('fullName')
	if (!common.businessName) errors.push('businessName')
	if (!EMAIL.test(common.email)) errors.push('email')
	if (!Object.hasOwn(CATEGORY, category)) errors.push('category')
	if (!location) errors.push('location')
	if (!story) errors.push('story')
	if (phoneText && !/^1?\d{10}$/.test(digits)) errors.push('phone')
	if (body.consent !== true) errors.push('consent')
	if (errors.length) return { ok: false, status: 422, error: `invalid: ${errors.join(', ')}` }
	return { ok: true, lead: { ...common, category: CATEGORY[category], location, story, website: str(body.website, 200), phone: digits ? `+1${digits.slice(-10)}` : '' } }
}

export const guestNote = (l) => [
	'Podcast guest application (website)',
	`Name: ${l.fullName}`,
	`Business: ${l.businessName}`,
	`Category: ${l.category}`,
	`Location: ${l.location}`,
	`Email: ${l.email}`,
	`Phone: ${l.phone || 'not given'}`,
	`Website or Instagram: ${l.website || 'not given'}`,
	`Their story: ${l.story}`,
	'Permission: contact about this application only. No marketing or texting consent was given.',
	`Referral code: ${l.ref || 'none'}`,
	`UTM: ${Object.entries(l.utm).map(([k, v]) => `${k}=${v}`).join(', ') || 'none'}`,
	`Submitted: ${l.submittedAt}`,
].join('\n')

export const guestWebhookPayload = (l, { contactId, test }) => ({
	formType: 'podcast-guest-application',
	eventId: l.eventId,
	contactId,
	firstName: l.firstName, lastName: l.lastName, email: l.email, phone: l.phone,
	businessName: l.businessName, category: l.category, location: l.location, website: l.website, story: l.story,
	ref: l.ref, page: l.page,
	...Object.fromEntries(UTM_KEYS.map((k) => [k, l.utm[k] ?? ''])),
	submittedAt: l.submittedAt,
	test: test ? 'Yes' : 'No',
})

/** Throws unless every step worked, so the visitor never sees a false success. */
export async function deliverGuest(lead, env = process.env, fetchImpl = fetch) {
	const { GHL_PRIVATE_TOKEN: token, GHL_LOCATION_ID: locationId, GHL_PODCAST_WEBHOOK_URL: webhookUrl } = env
	if (!token || !locationId || !webhookUrl) throw new Error('not-configured')
	const test = env.VERCEL_ENV !== 'production'
	const ghl = createGhl(token, fetchImpl)
	const website = toLink(lead.website)
	const id = await ghl.upsert({
		locationId,
		firstName: lead.firstName,
		...(lead.lastName ? { lastName: lead.lastName } : {}),
		name: lead.fullName,
		email: lead.email,
		...(lead.phone ? { phone: lead.phone } : {}),
		companyName: lead.businessName,
		...(website ? { website } : {}),
		source: 'Website: Podcast guest application',
	})
	await ghl.tagAndNote(id, ['podcast-guest', 'podcast-application', ...(test ? ['test'] : [])], guestNote(lead))
	await ghl.webhook(webhookUrl, guestWebhookPayload(lead, { contactId: id, test }))
}
