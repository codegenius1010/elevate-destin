// Read helpers shared by pages, the prerenderer, and tests.

const TIME_ZONE = 'America/Chicago' // Destin, FL

/** Today's date (YYYY-MM-DD) on the Emerald Coast. */
export function localDate(now) {
	return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now))
}

export const isPublished = (item, { includeDrafts = false } = {}) => includeDrafts || item?.status === 'published'

/** An event is past once its date is before today. On the day itself it is still upcoming. */
export const isPast = (event, now) => event.date < localDate(now)

export function getEvents(content, opts = {}) {
	return content.events.filter((e) => isPublished(e, opts))
}

export function getUpcomingEvents(content, now, opts) {
	return getEvents(content, opts).filter((e) => !isPast(e, now)).sort((a, b) => a.date.localeCompare(b.date))
}

export function getPastEvents(content, now, opts) {
	return getEvents(content, opts).filter((e) => isPast(e, now)).sort((a, b) => b.date.localeCompare(a.date))
}

export const getEvent = (content, slug, opts) => getEvents(content, opts).find((e) => e.slug === slug)
export const getMedia = (content, id) => (id ? content.media.byId[id] ?? null : null)
export const getGallery = (content, name) => (content.media.galleries[name] ?? []).map((id) => content.media.byId[id])
export const getInitiative = (content, id) => content.initiatives.find((i) => i.id === id && i.status === 'published') ?? null
export const getEpisodes = (content, opts) => content.episodes.filter((e) => isPublished(e, opts)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
export const getBusinesses = (content, opts) => content.businesses.filter((b) => isPublished(b, opts))
export const getServices = (content) => content.services.filter((s) => s.status !== 'hidden')
/** Published posts whose date has arrived, newest first. A future date schedules a post. */
export const getPosts = (content, now, opts = {}) => content.blog.posts
	.filter((p) => isPublished(p, opts) && (opts.includeDrafts || p.date <= localDate(now)))
	.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
export const getCluster = (content, id) => content.blog.clusters.find((c) => c.id === id) ?? null
export const categoryLabel = (content, id) => content.spotlightCategories.find((c) => c.id === id)?.label ?? id

/** "Saturday, December 12, 2026", formatted identically on server and client. */
export function formatDate(iso, style = 'long') {
	const d = new Date(`${iso}T12:00:00Z`)
	const opts = style === 'short'
		? { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }
		: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }
	return new Intl.DateTimeFormat('en-US', opts).format(d)
}

export function dateParts(iso) {
	const d = new Date(`${iso}T12:00:00Z`)
	return {
		month: new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(d).toUpperCase(),
		day: d.getUTCDate(),
		year: d.getUTCFullYear(),
	}
}
