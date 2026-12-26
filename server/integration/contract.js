// Website side of the Elevate OS contract, schema version 1. See docs/integrations/elevate-os-contract.md.
// Validation is strict: an unknown field is rejected, so private data can't slip through unnoticed.
import { spotlightCategories } from '../../src/content/businesses.js'
import { websitePlans } from '../../src/content/catalog.js'

export const SCHEMA_VERSION = '1'
export const CATEGORY_IDS = spotlightCategories.map((c) => c.id)
const CATALOG_IDS = [...websitePlans.map((p) => p.id), 'review-automation', 'missed-call-text-back', 'crm-follow-up', 'ai-receptionist', 'local-seo', 'social-content', 'growth-package', 'comprehensive']

const ID = /^[a-z0-9][a-z0-9_-]{5,79}$/
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const STAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// ── Field checkers: (value, path, errors, ctx) ──
const fail = (errors, path, msg) => { errors.push(`${path}: ${msg}`) }
const pattern = (re, msg) => (v, p, e) => { if (typeof v !== 'string' || !re.test(v)) fail(e, p, msg) }
const text = (max, min = 1) => (v, p, e) => {
	if (typeof v !== 'string' || v.trim().length < min || v.length > max) return fail(e, p, `must be text of ${min} to ${max} characters`)
	if (/<\/?[a-z!]/i.test(v) || /javascript:/i.test(v)) fail(e, p, 'must be plain text, without HTML or scripts')
}
const int = (min, max) => (v, p, e) => { if (!Number.isInteger(v) || v < min || v > max) fail(e, p, `must be a whole number from ${min} to ${max}`) }
const bool = (v, p, e) => { if (typeof v !== 'boolean') fail(e, p, 'must be true or false') }
const oneOf = (list) => (v, p, e) => { if (!list.includes(v)) fail(e, p, `must be one of ${list.join(', ')}`) }
const nullable = (check) => (v, p, e, c) => { if (v !== null) check(v, p, e, c) }
const date = (v, p, e) => { if (typeof v !== 'string' || !DATE.test(v) || Number.isNaN(Date.parse(v))) fail(e, p, 'must be a date (YYYY-MM-DD)') }
const stamp = (v, p, e) => { if (typeof v !== 'string' || !STAMP.test(v) || Number.isNaN(Date.parse(v))) fail(e, p, 'must be a UTC time (YYYY-MM-DDTHH:MM:SSZ)') }
/** Public https link: no credentials, custom ports, IP addresses or local names. */
export function isPublicUrl(v) {
	if (typeof v !== 'string' || v.length > 500 || /\s/.test(v)) return false
	let u
	try { u = new URL(v) } catch { return false }
	return u.protocol === 'https:' && !u.username && !u.password && !u.port && /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(u.hostname) && !/\.(local|internal|localhost)$/i.test(u.hostname)
}
const url = (v, p, e) => { if (!isPublicUrl(v)) fail(e, p, 'must be a public https link') }
const assetUrl = (v, p, e, ctx) => {
	if (!isPublicUrl(v)) return fail(e, p, 'must be a public https link')
	if (!ctx.assetHosts.includes(new URL(v).hostname)) fail(e, p, 'is not on an approved asset host')
}
const list = (check, max) => (v, p, e, c) => {
	if (!Array.isArray(v) || v.length > max) return fail(e, p, `must be a list of up to ${max}`)
	v.forEach((x, i) => check(x, `${p}[${i}]`, e, c))
}
/** `fields`: { name: check }. A name ending in "?" is optional. */
const object = (fields) => {
	const spec = Object.entries(fields).map(([k, check]) => [k.replace('?', ''), k.endsWith('?'), check])
	const known = new Set(spec.map(([k]) => k))
	return (v, p, e, c) => {
		if (!v || typeof v !== 'object' || Array.isArray(v)) return fail(e, p, 'must be an object')
		for (const k of Object.keys(v)) if (!known.has(k)) fail(e, `${p}.${k}`, 'is not an allowed field')
		for (const [k, optional, check] of spec) {
			if (!Object.hasOwn(v, k)) { if (!optional) fail(e, `${p}.${k}`, 'is required') } else check(v[k], `${p}.${k}`, e, c)
		}
	}
}

const links = list(object({ label: text(40), url }), 10)
const clips = list(object({ title: text(120), url }), 10)
const PUBLIC_FIELDS = {
	business_profile: object({
		category: oneOf(CATEGORY_IDS), city: text(60), summary: text(300, 40), 'story?': list(text(3000), 30), 'service_area?': text(120),
		'offerings?': list(text(80), 20), 'owner?': object({ name: text(80), 'bio?': text(1000) }),
		'address?': text(160), 'phone?': pattern(/^[+\d][\d ().-]{8,18}$/, 'must be a phone number'), 'email?': pattern(EMAIL, 'must be an email address'),
		'website?': url, 'socials?': links, 'clips?': clips, 'episode_slugs?': list(pattern(SLUG, 'must be a slug'), 20), sponsored: bool, last_verified: date,
	}),
	podcast_episode: object({
		number: int(1, 100000), published_on: date, summary: text(1500, 40), 'city?': text(60),
		guest: object({ name: text(80), 'role?': text(80) }),
		'business?': object({ name: text(120), 'category?': oneOf(CATEGORY_IDS), 'website?': url, 'profile_slug?': pattern(SLUG, 'must be a slug') }),
		'youtube_id?': pattern(/^[\w-]{6,20}$/, 'must be a YouTube video ID'), 'audio_url?': url, 'duration_minutes?': int(1, 600),
		'takeaways?': list(text(300), 12), 'chapters?': list(object({ time: pattern(/^(\d{1,2}:)?\d{1,2}:\d{2}$/, 'must be a time like 12:30'), title: text(120) }), 40),
		'transcript?': text(200000), 'clips?': clips, 'socials?': links, sponsored: bool,
	}),
	article: object({
		seo_title: text(70), description: text(170, 70), primary_keyword: text(80), cluster: oneOf(['business', 'community', 'social', 'date-nights']),
		written_on: date, fact_checked_on: date, sources: list(url, 30), body_markdown: text(60000, 2000),
	}),
}
const asset = object({ asset_id: pattern(ID, 'must be an ID'), role: oneOf(['cover', 'logo', 'photo', 'owner_photo', 'guest_photo']), url: assetUrl, alt: text(200), 'credit?': text(80), rights_ref: text(80) })

const contentBody = (v, p, e, c) => {
	object({
		content_id: pattern(ID, 'must be 6 to 80 lowercase letters, numbers, _ or -'), revision: int(1, 1e6), type: oneOf(Object.keys(PUBLIC_FIELDS)),
		slug: pattern(SLUG, 'must be lowercase-with-hyphens'), title: text(120), public_fields: () => {}, assets: list(asset, 30),
		rights_status: oneOf(['pending_review', 'approved', 'revoked']), rights_ref: nullable(text(80)), publication_state: oneOf(['draft']),
	})(v, p, e, c)
	if (!v || typeof v !== 'object') return
	if (Object.hasOwn(PUBLIC_FIELDS, v.type)) PUBLIC_FIELDS[v.type](v.public_fields, `${p}.public_fields`, e, c)
	if (v.rights_status === 'approved' && !v.rights_ref) fail(e, `${p}.rights_ref`, 'is required when rights are approved')
}
const BODIES = {
	'content.draft.upsert.v1': { content: contentBody },
	'content.publication.authorized.v1': { publication: object({ content_id: pattern(ID, 'must be an ID'), revision: int(1, 1e6), action: oneOf(['publish', 'unpublish']), authorization_ref: text(80) }) },
	'catalog.approved.v1': {
		catalog: object({
			catalog_version: int(1, 1e6), currency: oneOf(['USD']), effective_at: stamp, authorization_ref: text(80),
			plans: list(object({ id: oneOf(CATALOG_IDS), monthly: int(1, 100000), setup: nullable(int(0, 100000)), from: bool, active: bool, public: bool }), 40),
		}),
	},
}

/** Checks an inbound event. Returns a list of problems (empty when valid). Never echoes the values it rejects. */
export function validateEvent(event, { assetHosts = [], now = Date.now() } = {}) {
	const errors = []
	if (!event || typeof event !== 'object' || Array.isArray(event)) return ['event: must be an object']
	if (event.schema_version !== SCHEMA_VERSION) return [`event.schema_version: must be "${SCHEMA_VERSION}"`]
	if (!Object.hasOwn(BODIES, event.event_type)) return ['event.event_type: is not supported']
	object({ schema_version: () => {}, event_type: () => {}, event_id: pattern(ID, 'must be 6 to 80 lowercase letters, numbers, _ or -'), occurred_at: stamp, ...BODIES[event.event_type] })(event, 'event', errors, { assetHosts })
	if (Date.parse(event.occurred_at) > now + 5 * 60_000) fail(errors, 'event.occurred_at', 'is in the future')
	if (event.catalog?.plans && Array.isArray(event.catalog.plans) && new Set(event.catalog.plans.map((x) => x?.id)).size !== event.catalog.plans.length) fail(errors, 'event.catalog.plans', 'lists a plan twice')
	return errors
}
