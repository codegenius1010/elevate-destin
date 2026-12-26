// Single entry point for all site content. Pages never import content files directly;
// they receive data from the route resolver, which keeps pages testable with fixtures.
import { site, podcastSettings } from './site.js'
import { events } from './events.js'
import { initiatives } from './initiatives.js'
import { episodes } from './podcast.js'
import { businesses, spotlightCategories } from './businesses.js'
import { services } from './services.js'
import { catalog } from './catalog.js'
import { forms } from './forms.js'
import { importedBusinesses, importedEpisodes } from './imported.js'
import { blogClusters, posts } from './blog.js'
import { dateNights, amenities, packages, addOns, availabilityTemplate, bookingTerms, occasions, campaigns, dateNightFaqs, whoFor, eveningFlow, gallery as dateNightGallery } from './date-nights.js'
import whiteSocialManifest from './media/white-social-2026.js'
import whiteSocialGenerated from './media/generated/white-social-2026.js'
import nyeManifest from './media/nye-2026.js'
import nyeGenerated from './media/generated/nye-2026.js'
import dateNightsManifest from './media/date-nights.js'
import dateNightsGenerated from './media/generated/date-nights.js'
import blogStockManifest from './media/blog-stock.js'
import blogStockGenerated from './media/generated/blog-stock.js'

// Register each media collection: [editorial manifest, generated dimensions].
const mediaCollections = {
	'white-social-2026': [whiteSocialManifest, whiteSocialGenerated],
	'nye-2026': [nyeManifest, nyeGenerated],
	'date-nights': [dateNightsManifest, dateNightsGenerated],
	'blog-stock': [blogStockManifest, blogStockGenerated],
}

export function buildMedia(collections) {
	const byId = {}
	const galleries = {}
	for (const [name, [manifest, generated]] of Object.entries(collections)) {
		galleries[name] = []
		for (const item of [...(manifest.photos ?? []), ...(manifest.videos ?? [])]) {
			// Unapproved media, or media that has not been processed yet, is invisible to the site.
			if (!item.approved || !generated[item.id]) continue
			byId[item.id] = { ...item, ...generated[item.id], collection: name }
			if (item.type === 'image') galleries[name].push(item.id)
		}
	}
	return { byId, galleries }
}

export const content = {
	site,
	podcast: podcastSettings,
	events,
	initiatives,
	// Hand-written entries, then approved entries imported from Elevate OS (scripts/os-content.mjs).
	episodes: [...episodes, ...importedEpisodes],
	businesses: [...businesses, ...importedBusinesses],
	spotlightCategories,
	services,
	catalog,
	forms,
	blog: { clusters: blogClusters, posts },
	dateNights: { settings: dateNights, amenities, packages, addOns, availabilityTemplate, bookingTerms, occasions, campaigns, faqs: dateNightFaqs, whoFor, eveningFlow, gallery: dateNightGallery },
	media: buildMedia(mediaCollections),
	mediaManifests: Object.fromEntries(Object.entries(mediaCollections).map(([k, [m]]) => [k, m])),
}
