// Builds the <head> markup for each prerendered page, plus JSON-LD helpers.

import { serviceUrl } from '../content/services.js'

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const abs = (site, path) => (path && /^https?:/.test(path) ? path : `${site.url}${path ?? ''}`)

export const SERIF_FONT = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap'

export function renderHead(meta, site) {
	const title = meta.title ? `${meta.title}` : `${site.name} | ${site.tagline}`
	const description = meta.description ?? site.description
	const canonical = abs(site, meta.path)
	const image = abs(site, meta.image ?? site.defaultOgImage)
	const tags = [
		`<title>${esc(title)}</title>`,
		`<meta name="description" content="${esc(description)}" />`,
		`<link rel="canonical" href="${esc(canonical)}" />`,
		meta.noindex ? '<meta name="robots" content="noindex, follow" />' : '<meta name="robots" content="index, follow, max-image-preview:large" />',
		`<meta property="og:type" content="${esc(meta.ogType ?? 'website')}" />`,
		`<meta property="og:site_name" content="${esc(site.name)}" />`,
		`<meta property="og:title" content="${esc(meta.ogTitle ?? title)}" />`,
		`<meta property="og:description" content="${esc(description)}" />`,
		`<meta property="og:url" content="${esc(canonical)}" />`,
		`<meta property="og:image" content="${esc(image)}" />`,
		meta.imageAlt ? `<meta property="og:image:alt" content="${esc(meta.imageAlt)}" />` : '',
		'<meta property="og:locale" content="en_US" />',
		'<meta name="twitter:card" content="summary_large_image" />',
		`<meta name="twitter:title" content="${esc(meta.ogTitle ?? title)}" />`,
		`<meta name="twitter:description" content="${esc(description)}" />`,
		`<meta name="twitter:image" content="${esc(image)}" />`,
		...(meta.fonts?.includes('serif') ? [`<link rel="stylesheet" href="${SERIF_FONT}" />`] : []),
		...(meta.redirect ? [`<meta http-equiv="refresh" content="0; url=${esc(meta.redirect)}" />`] : []),
		...(meta.jsonLd ?? []).filter(Boolean).map((ld) => `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`),
	]
	return tags.filter(Boolean).join('\n    ')
}

// ── JSON-LD builders ──

export const organizationLd = (site) => ({
	'@context': 'https://schema.org',
	'@type': 'Organization',
	'@id': `${site.url}/#organization`,
	name: site.name,
	url: `${site.url}/`,
	logo: `${site.url}/images/icon-dark.svg`,
	description: site.description,
	areaServed: site.areaServed.map((name) => ({ '@type': 'Place', name: `${name}, FL` })),
	sameAs: site.socials.filter((s) => s.url).map((s) => s.url),
})

export const websiteLd = (site) => ({
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': `${site.url}/#website`,
	name: site.name,
	url: `${site.url}/`,
	publisher: { '@id': `${site.url}/#organization` },
})

export const breadcrumbLd = (site, crumbs) => crumbs.length < 2 ? null : ({
	'@context': 'https://schema.org',
	'@type': 'BreadcrumbList',
	itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: abs(site, c.href) })),
})

/** Event structured data. Only public locations are described; private ones get no location. */
export function eventLd(site, event, image) {
	const loc = event.location
	if (loc.visibility !== 'public') return null // schema.org Event requires a location; we never publish private ones
	return {
		'@context': 'https://schema.org',
		'@type': 'Event',
		name: event.title,
		description: event.summary,
		startDate: event.date,
		eventStatus: 'https://schema.org/EventScheduled',
		eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
		location: {
			'@type': 'Place',
			name: loc.venue ?? loc.city,
			address: { '@type': 'PostalAddress', ...(loc.address ? { streetAddress: loc.address } : {}), addressLocality: loc.city, addressRegion: loc.region, addressCountry: loc.country },
		},
		image: image ? [abs(site, image)] : undefined,
		organizer: { '@type': 'Organization', name: site.name, url: `${site.url}/` },
		...(event.entertainment?.length ? { performer: event.entertainment.map((e) => ({ '@type': 'Person', name: e.name, ...(e.url ? { sameAs: e.url } : {}) })) } : {}),
		url: `${site.url}/events/${event.slug}/`,
	}
}

export function videoLd(site, video, uploadDate) {
	return {
		'@context': 'https://schema.org',
		'@type': 'VideoObject',
		name: video.title,
		description: video.alt,
		thumbnailUrl: [abs(site, video.poster)],
		contentUrl: abs(site, video.src),
		uploadDate,
		...(video.duration ? { duration: `PT${video.duration}S` } : {}),
	}
}

export function podcastEpisodeLd(site, podcast, ep) {
	const url = `${site.url}/podcast/${ep.slug}/`
	return {
		'@context': 'https://schema.org',
		'@type': 'PodcastEpisode',
		url,
		name: ep.title,
		episodeNumber: ep.number,
		datePublished: ep.publishedAt,
		description: ep.summary,
		...(ep.durationMinutes ? { timeRequired: `PT${ep.durationMinutes}M` } : {}),
		partOfSeries: { '@type': 'PodcastSeries', name: podcast.fullName, url: `${site.url}/podcast/` },
		...(ep.audioUrl ? { associatedMedia: { '@type': 'MediaObject', contentUrl: ep.audioUrl } } : {}),
		...(ep.video?.provider === 'youtube' ? {
			video: {
				'@type': 'VideoObject',
				name: ep.title,
				description: ep.summary,
				uploadDate: ep.publishedAt,
				thumbnailUrl: [`https://i.ytimg.com/vi/${ep.video.id}/hqdefault.jpg`],
				embedUrl: `https://www.youtube-nocookie.com/embed/${ep.video.id}`,
			},
		} : {}),
	}
}

export function localBusinessLd(site, b) {
	return {
		'@context': 'https://schema.org',
		'@type': 'LocalBusiness',
		name: b.name,
		description: b.description,
		...(b.website ? { url: b.website } : {}),
		...(b.phone ? { telephone: b.phone } : {}),
		...(b.cover ? { image: abs(site, b.cover) } : {}),
		address: { '@type': 'PostalAddress', ...(b.address ? { streetAddress: b.address } : {}), addressLocality: b.city, addressRegion: 'FL', addressCountry: 'US' },
		sameAs: (b.socials ?? []).map((s) => s.url).filter(Boolean),
	}
}

export function blogPostingLd(site, post, image) {
	const url = `${site.url}/blog/${post.slug}/`
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: url,
		headline: post.title,
		description: post.description,
		datePublished: post.date,
		dateModified: post.updated ?? post.date,
		wordCount: post.wordCount,
		keywords: [post.primaryKeyword, ...(post.secondaryKeywords ?? [])].filter(Boolean).join(', '),
		articleSection: post.clusterLabel,
		inLanguage: 'en-US',
		...(image ? { image: [abs(site, image)] } : {}),
		author: { '@type': 'Organization', name: post.author ?? site.name, url: `${site.url}/` },
		publisher: { '@id': `${site.url}/#organization` },
		isPartOf: { '@type': 'Blog', '@id': `${site.url}/blog/#blog`, name: `${site.name} Blog` },
	}
}

/**
 * Date Nights package: a Service with its per-couple Offer(s). No address or location beyond the city.
 * `availability` is stated only once the package can actually be booked, so search engines never show
 * an experience as "in stock" while reservations are closed.
 */
export function packageServiceLd(site, pkg, bookable) {
	const url = `${site.url}/date-nights/${pkg.slug}/`
	const offer = (extra) => ({
		'@type': 'Offer', priceCurrency: 'USD', url, eligibleQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: 'couple' },
		...(bookable ? { availability: 'https://schema.org/InStock' } : {}), ...extra,
	})
	return {
		'@context': 'https://schema.org',
		'@type': 'Service',
		'@id': `${url}#service`,
		name: pkg.name,
		serviceType: 'Private spa and date night experience for couples',
		description: pkg.summary,
		url,
		areaServed: { '@type': 'City', name: 'Destin, FL' },
		audience: { '@type': 'PeopleAudience', suggestedMinAge: 21 },
		provider: { '@id': `${site.url}/#organization` },
		brand: { '@type': 'Brand', name: 'Elevate Date Nights' },
		offers: pkg.collections
			? pkg.collections.map((c) => offer({ name: `${pkg.name}: ${c.name}`, price: c.price }))
			: offer({ name: pkg.name, price: pkg.price }),
	}
}

/** Business services, one Service each. No prices, ratings, or reviews. */
export const businessServicesLd = (site, services) => services.map((s) => ({
	'@context': 'https://schema.org',
	'@type': 'Service',
	'@id': `${site.url}${serviceUrl(s.id)}`,
	name: s.title,
	description: s.summary,
	url: `${site.url}${serviceUrl(s.id)}`,
	provider: { '@id': `${site.url}/#organization` },
	areaServed: site.areaServed.map((name) => ({ '@type': 'Place', name: `${name}, FL` })),
}))

/** FAQPage data. Google shows FAQ rich results only for some sites, but the markup still describes the page. */
export const faqLd = (faqs) => !faqs?.length ? null : ({
	'@context': 'https://schema.org',
	'@type': 'FAQPage',
	mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
})
