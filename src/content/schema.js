// Content validation. Runs during `npm run build` (errors stop the build) and in `npm test`.
// Rules encode the site's publishing policy: no private addresses, no thin profiles,
// no unapproved media, no pricing or savings claims.

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const STATUSES = ['draft', 'published']
const PRIVATE_LOCATION_KEYS = new Set(['visibility', 'publicLabel', 'note'])
const PRICING = /\$\s?\d|\b\d+(\.\d+)?\s?%|\bsave\s+\d|\bguarantee/i

const text = (v) => typeof v === 'string' && v.trim().length > 0
const paragraphs = (v) => (Array.isArray(v) ? v.join(' ') : v ?? '')

export function validateContent(content) {
	const errors = []
	const warnings = []
	const err = (where, msg) => errors.push(`${where}: ${msg}`)
	const warn = (where, msg) => warnings.push(`${where}: ${msg}`)
	const media = content.media.byId
	const eventSlugs = new Set(content.events.map((e) => e.slug))
	const businessSlugs = new Set(content.businesses.map((b) => b.slug))
	const categoryIds = new Set(content.spotlightCategories.map((c) => c.id))

	const unique = (list, key, label) => {
		const seen = new Set()
		for (const item of list) {
			if (seen.has(item[key])) err(label, `duplicate ${key} "${item[key]}"`)
			seen.add(item[key])
		}
	}
	unique(content.events, 'slug', 'events')
	unique(content.episodes, 'slug', 'episodes')
	unique(content.businesses, 'slug', 'businesses')

	// ── Media manifests ──
	for (const [name, manifest] of Object.entries(content.mediaManifests)) {
		for (const item of [...(manifest.photos ?? []), ...(manifest.videos ?? [])]) {
			const where = `media/${name}/${item.id}`
			if (!text(item.alt)) err(where, 'alt text is required')
			else if (item.alt.length > 200) warn(where, 'alt text is long; keep it under ~150 characters')
			if (/^(image|photo|picture) of/i.test(item.alt ?? '')) warn(where, 'alt text should not start with "image of"')
			if (typeof item.approved !== 'boolean') err(where, 'approved must be true or false')
			if (item.approved && !media[item.id]) warn(where, 'approved but not processed yet; run `npm run media`')
			if (item.posterImage && !media[item.posterImage]) err(where, `posterImage "${item.posterImage}" is not an approved photo`)
		}
	}

	// ── Events ──
	for (const e of content.events) {
		const where = `events/${e.slug}`
		if (!SLUG.test(e.slug ?? '')) err(where, 'slug must be lowercase-with-hyphens')
		if (!STATUSES.includes(e.status)) err(where, `status must be one of ${STATUSES.join(', ')}`)
		if (!text(e.title)) err(where, 'title is required')
		if (!ISO_DATE.test(e.date ?? '')) err(where, 'date must be YYYY-MM-DD')
		const loc = e.location ?? {}
		if (!['public', 'private'].includes(loc.visibility)) err(where, "location.visibility must be 'public' or 'private'")
		if (loc.visibility === 'private') {
			for (const key of Object.keys(loc)) {
				if (!PRIVATE_LOCATION_KEYS.has(key)) err(where, `private locations may not include "${key}". Private addresses must never be stored in site content`)
			}
		}
		if (loc.visibility === 'public' && !text(loc.venue) && !text(loc.city)) err(where, 'public locations need a venue or city')
		if (e.status !== 'published') continue
		if (!text(e.summary)) err(where, 'summary is required to publish')
		if (e.cover?.image && !media[e.cover.image]) err(where, `cover image "${e.cover.image}" is not an approved, processed photo`)
		for (const v of e.videos ?? []) if (!media[v]) err(where, `video "${v}" is not approved/processed`)
		if (e.gallery && !content.media.galleries[e.gallery]) err(where, `gallery "${e.gallery}" does not exist`)
		for (const r of e.related ?? []) if (!eventSlugs.has(r)) err(where, `related event "${r}" does not exist`)
		for (const s of e.sponsors ?? []) {
			if (!text(s.name)) err(where, 'sponsor name is required')
			if (!s.approved) err(where, `sponsor "${s.name}" needs approved: true (documented approval to be listed)`)
		}
		if (e.impact && !content.initiatives.find((i) => i.id === e.impact)) err(where, `impact "${e.impact}" does not exist`)
		if (e.rsvpUrl && !/^https:\/\//.test(e.rsvpUrl)) err(where, 'rsvpUrl must be an https URL')
	}

	// ── Initiatives ──
	for (const i of content.initiatives) {
		const where = `initiatives/${i.id}`
		if (!text(i.beneficiary?.name)) err(where, 'beneficiary.name is required')
		for (const p of [...(i.photos ?? []), ...(i.deliveryPhotos ?? [])]) if (!media[p]) warn(where, `photo "${p}" is not approved/processed`)
		for (const o of i.outcomes ?? []) if (!text(o.label) || !text(String(o.value ?? ''))) err(where, 'each outcome needs a label and a counted value')
	}

	// ── Podcast episodes ──
	for (const ep of content.episodes) {
		const where = `episodes/${ep.slug}`
		if (!SLUG.test(ep.slug ?? '')) err(where, 'slug must be lowercase-with-hyphens')
		if (!STATUSES.includes(ep.status)) err(where, 'invalid status')
		if (ep.status !== 'published') continue
		if (!Number.isInteger(ep.number)) err(where, 'number is required')
		if (!text(ep.title)) err(where, 'title is required')
		if (!ISO_DATE.test(ep.publishedAt ?? '')) err(where, 'publishedAt must be YYYY-MM-DD')
		if (!text(ep.guest?.name)) err(where, 'guest.name is required')
		if (!text(ep.summary)) err(where, 'summary is required')
		if (!ep.video && !ep.audioUrl) err(where, 'a published episode needs a video or an audioUrl')
		if (ep.video?.provider === 'youtube' && !/^[\w-]{6,}$/.test(ep.video.id ?? '')) err(where, 'video.id must be a YouTube video id')
		if (ep.business?.category && !categoryIds.has(ep.business.category)) err(where, `unknown category "${ep.business.category}"`)
		if (ep.business?.profile && !businessSlugs.has(ep.business.profile)) err(where, `business profile "${ep.business.profile}" does not exist`)
	}

	// ── Business profiles ──
	for (const b of content.businesses) {
		const where = `businesses/${b.slug}`
		if (!SLUG.test(b.slug ?? '')) err(where, 'slug must be lowercase-with-hyphens')
		if (!STATUSES.includes(b.status)) err(where, 'invalid status')
		if (b.status !== 'published') continue
		if (!text(b.name)) err(where, 'name is required')
		if (!categoryIds.has(b.category)) err(where, `unknown category "${b.category}"`)
		if (!text(b.description)) err(where, 'description is required')
		if (paragraphs(b.story).length < 400) err(where, 'story is too thin to publish (needs at least ~400 characters of original writing)')
		if (!b.cover && !(b.photos ?? []).length) err(where, 'a cover image or photos are required to publish')
		if (typeof b.sponsored !== 'boolean') err(where, 'sponsored must be true or false (paid placements are disclosed)')
	}

	// ── Services ──
	for (const s of content.services) {
		const where = `services/${s.id}`
		if (!['available', 'coming-soon', 'hidden'].includes(s.status)) err(where, 'invalid status')
		const copy = [s.summary, s.note, ...(s.points ?? [])].join(' ')
		if (PRICING.test(copy)) err(where, 'looks like pricing, percentages, or guarantees. Remove until approved')
	}

	if (content.dateNights) validateDateNights(content.dateNights, err, warn)

	return { errors, warnings }
}

// Keys that would reveal the private residence or operations. They must never appear in public content.
const PRIVATE_KEYS = /^(address|streetAddress|street|addressLine\d?|zip|postalCode|lat|lng|latitude|longitude|geo|gps|arrival\w*|accessCode|gateCode|doorCode|wifi\w*|ownerSchedule|custody\w*|cost\w*|margin\w*|contribution\w*)$/i
const DN_STATUSES = ['draft', 'coming-soon', 'waitlist', 'live']
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/

function validateDateNights(dn, err, warn) {
	const scan = (value, path) => {
		if (Array.isArray(value)) return value.forEach((v, i) => scan(v, `${path}[${i}]`))
		if (value && typeof value === 'object') {
			for (const [k, v] of Object.entries(value)) {
				if (PRIVATE_KEYS.test(k)) err(`dateNights${path}.${k}`, 'private/operational field in public content. Store it server-side (see docs/DATE_NIGHT_OPERATIONS.md)')
				scan(v, `${path}.${k}`)
			}
		}
	}
	scan(dn, '')

	const amenity = Object.fromEntries(dn.amenities.map((a) => [a.id, a]))
	if (!DN_STATUSES.includes(dn.settings.bookingMode)) err('dateNights', `bookingMode must be one of ${DN_STATUSES.join(', ')}`)
	for (const p of dn.packages) {
		const where = `dateNights/packages/${p.id}`
		if (!DN_STATUSES.includes(p.status)) err(where, 'invalid status')
		if (!p.collections && !(p.price > 0)) err(where, 'price is required')
		if (p.status === 'live') {
			if (dn.settings.bookingMode !== 'live') err(where, "a package can only be live when bookingMode is 'live'")
			if (!p.durationMinutes) err(where, 'cannot be live without an approved duration')
			for (const id of p.includes ?? []) if (amenity[id] && !amenity[id].approved) err(where, `includes "${id}", which is not approved for guest use yet`)
		}
		if (p.photoValue && p.photoValue.approved !== true && p.photoValue.approved !== false) err(where, 'photoValue.approved must be true or false')
	}
	for (const a of dn.addOns) {
		for (const pkg of a.eligible) if (!dn.packages.find((p) => p.id === pkg)) err(`dateNights/addOns/${a.id}`, `unknown package "${pkg}"`)
		if (!['prepaid', 'post-session'].includes(a.timing)) err(`dateNights/addOns/${a.id}`, "timing must be 'prepaid' or 'post-session'")
	}
	for (const [day, cfg] of Object.entries(dn.availabilityTemplate.weekdays)) {
		for (const s of cfg.slots) if (!HHMM.test(s.start)) err(`dateNights/availability/${day}`, `bad time "${s.start}"`)
	}
	for (const c of dn.campaigns) {
		if (!DN_STATUSES.includes(c.status)) err(`dateNights/campaigns/${c.id}`, 'invalid status')
		if (c.salesEnabled && dn.settings.bookingMode !== 'live') err(`dateNights/campaigns/${c.id}`, 'paid sales cannot be enabled before launch')
	}
	for (const g of dn.guides) {
		if (g.status !== 'published') continue
		const entries = g.sections.flatMap((s) => s.entries)
		if (entries.filter((e) => !e.own).length < 6) err(`guides/${g.slug}`, 'needs at least 6 verified third-party entries to be genuinely useful')
		for (const e of entries) if (!e.verifiedAt || !e.source) err(`guides/${g.slug}/${e.name}`, 'each entry needs verifiedAt and source')
	}
	if (!dn.settings.photographyPartner.url) warn('dateNights', 'Second Skin Boudoir URL is not set; partner links are hidden')
}
