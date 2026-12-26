// URL → page, props, and <head> metadata. Used by the prerenderer and the client.
import Home from './pages/Home.jsx'
import Events from './pages/Events.jsx'
import EventPage from './pages/EventPage.jsx'
import Podcast from './pages/Podcast.jsx'
import PodcastGuest, { guestFaqs } from './pages/PodcastGuest.jsx'
import Episode from './pages/Episode.jsx'
import Spotlight from './pages/Spotlight.jsx'
import BusinessProfile from './pages/BusinessProfile.jsx'
import Business from './pages/Business.jsx'
import BusinessAudit from './pages/BusinessAudit.jsx'
import BusinessService from './pages/BusinessService.jsx'
import BusinessWebsites from './pages/BusinessWebsites.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Partners from './pages/Partners.jsx'
import About from './pages/About.jsx'
import { BlogIndex, BlogPost } from './pages/Blog.jsx'
import { NotFound, Privacy, Redirect } from './pages/Misc.jsx'
import DateNightsLanding, { BookPage, GiftCardsPage, PackagePage, ValentinesPage } from './pages/DateNights.jsx'
import {
	getBusinesses, getEpisodes, getEvent, getGallery, getInitiative, getMedia, getPastEvents,
	getServices, getUpcomingEvents, isPast, formatDate, getPosts, getCluster,
} from './content/queries.js'
import { auditPage, businessFaqs, servicePages, websitesPage } from './content/business-pages.js'
import { groupServices } from './content/services.js'
import { blogPostingLd, breadcrumbLd, businessServicesLd, eventLd, faqLd, localBusinessLd, organizationLd, packageServiceLd, podcastEpisodeLd, videoLd, websiteLd } from './lib/seo.js'

const isBookable = (mode, status) => mode === 'live' && status === 'live'

/** Retired URLs that must keep working. */
export const REDIRECTS = { '/white-social/': { to: '/events/white-social-2026/', label: 'The White Social' } }

export const normalizePath = (p) => {
	const path = (p || '/').split(/[?#]/)[0].replace(/\/index\.html$/, '/').replace(/\/{2,}/g, '/')
	return path.endsWith('/') ? path : `${path}/`
}

const HOME = { label: 'Home', href: '/' }
const BIZ = { label: 'For Business', href: '/business/' }
const businessImageAlt = 'Elevate Destin for Business: More customers. Less work. Smarter growth.'

export function resolveRoute(rawPath, content, { now, includeDrafts = false }) {
	const path = normalizePath(rawPath)
	const { site, podcast } = content
	const opts = { includeDrafts }
	const crumbs = (...items) => [HOME, ...items]
	// Every page describes the organization (sitewide entity), its own data, and its breadcrumb trail.
	const page = (Component, props, meta) => ({ Component, props, meta: { path, ...meta, jsonLd: [organizationLd(site), ...(meta.jsonLd ?? []), meta.crumbs ? breadcrumbLd(site, meta.crumbs) : null] }, status: 200 })

	if (REDIRECTS[path]) {
		const r = REDIRECTS[path]
		return { Component: Redirect, props: r, status: 301, meta: { path: r.to, title: `${r.label} | ${site.name}`, noindex: true, redirect: r.to } }
	}

	if (path === '/') {
		const past = getPastEvents(content, now, opts)
		const recap = past.find((e) => e.gallery) ?? null
		return page(Home, {
			upcoming: getUpcomingEvents(content, now, opts),
			recap,
			initiative: recap?.impact ? getInitiative(content, recap.impact) : null,
			businesses: getBusinesses(content, opts),
			services: getServices(content),
		}, {
			title: `${site.name} | Social Events, Local Stories & Community in Destin, FL`,
			description: 'Elevate Destin brings people together across Destin, 30A, and the Emerald Coast through social events, local business stories, a video podcast, and community giving.',
			image: getMedia(content, 'ws-10')?.og,
			imageAlt: 'Guests dressed in white at The White Social in Destin',
			fonts: ['serif'], // Date Nights feature section
			jsonLd: [websiteLd(site)],
		})
	}

	if (path === '/events/') {
		const c = crumbs({ label: 'Events', href: '/events/' })
		return page(Events, { upcoming: getUpcomingEvents(content, now, opts), past: getPastEvents(content, now, opts), crumbs: c }, {
			title: `Destin Social Events & Things to Do on 30A | ${site.name}`,
			description: 'Upcoming social events, themed parties, and networking nights in Destin, 30A, and the Emerald Coast, plus photos and recaps from past Elevate Destin events.',
			crumbs: c,
		})
	}

	let m = path.match(/^\/events\/([a-z0-9-]+)\/$/)
	if (m) {
		const event = getEvent(content, m[1], opts)
		if (event) {
			const past = isPast(event, now)
			const c = crumbs({ label: 'Events', href: '/events/' }, { label: event.title, href: path })
			const cover = getMedia(content, event.cover?.image)
			const videos = (event.videos ?? []).map((v) => getMedia(content, v)).filter(Boolean)
			return page(EventPage, {
				event, past,
				gallery: event.gallery ? getGallery(content, event.gallery) : [],
				initiative: event.impact ? getInitiative(content, event.impact) : null,
				related: (event.related ?? []).map((s) => getEvent(content, s, opts)).filter(Boolean),
				crumbs: c,
			}, {
				title: past ? `${event.title} Recap: Photos & Highlights | ${site.name}` : `${event.title}, ${formatDate(event.date, 'short')} | ${site.name}`,
				description: event.summary,
				image: cover?.og ?? cover?.src,
				imageAlt: cover?.alt,
				ogType: 'article',
				crumbs: c,
				jsonLd: [eventLd(site, event, cover?.src), ...videos.map((v) => videoLd(site, v, event.date))],
			})
		}
	}

	if (path === '/podcast/') {
		const c = crumbs({ label: 'Podcast', href: '/podcast/' })
		return page(Podcast, { episodes: getEpisodes(content, opts), crumbs: c }, {
			title: `${podcast.fullName} | Emerald Coast Business Stories`,
			description: `${podcast.name} is a video podcast from Elevate Destin featuring the business owners, entrepreneurs, and personalities behind Destin, 30A, and the Emerald Coast.`,
			crumbs: c,
		})
	}

	if (path === '/podcast/become-a-guest/') {
		const c = crumbs({ label: 'Podcast', href: '/podcast/' }, { label: 'Become a guest', href: path })
		return page(PodcastGuest, { crumbs: c }, {
			title: `Be a Podcast Guest in Destin, FL | ${podcast.name}`,
			description: `Apply to be a guest on ${podcast.name}: a free, 30-minute remote video interview for Destin and Emerald Coast business owners. No purchase needed.`,
			crumbs: c,
			jsonLd: [faqLd(guestFaqs)],
		})
	}

	m = path.match(/^\/podcast\/([a-z0-9-]+)\/$/)
	if (m) {
		const episodes = getEpisodes(content, opts)
		const ep = episodes.find((e) => e.slug === m[1])
		if (ep) {
			const c = crumbs({ label: 'Podcast', href: '/podcast/' }, { label: `Episode ${ep.number}`, href: path })
			const business = ep.business?.profile ? getBusinesses(content, opts).find((b) => b.slug === ep.business.profile) ?? null : null
			return page(Episode, { ep, business, related: episodes.filter((e) => e.slug !== ep.slug).slice(0, 3), crumbs: c }, {
				title: ep.seo?.title ?? `Ep. ${ep.number}: ${ep.title} | ${podcast.name}`,
				description: ep.seo?.description ?? ep.summary,
				image: ep.guest?.photo,
				ogType: 'article',
				crumbs: c,
				jsonLd: [podcastEpisodeLd(site, podcast, ep)],
			})
		}
	}

	if (path === '/local-spotlight/') {
		const businesses = getBusinesses(content, opts)
		const c = crumbs({ label: 'Local Spotlight', href: path })
		return page(Spotlight, { businesses, crumbs: c }, {
			title: `Local Spotlight: Emerald Coast Businesses & Owners | ${site.name}`,
			description: 'Editorial features on local business owners and entrepreneurs in Destin, 30A, Santa Rosa Beach, Miramar Beach, and across the Emerald Coast.',
			crumbs: c,
			// Keep the directory out of search results until it has real profiles.
			noindex: businesses.length === 0,
		})
	}

	m = path.match(/^\/local-spotlight\/([a-z0-9-]+)\/$/)
	if (m) {
		const b = getBusinesses(content, opts).find((x) => x.slug === m[1])
		if (b) {
			const c = crumbs({ label: 'Local Spotlight', href: '/local-spotlight/' }, { label: b.name, href: path })
			const related = getBusinesses(content, opts).filter((x) => x.slug !== b.slug && !x.sponsored && (x.category === b.category || x.city === b.city)).slice(0, 3)
			return page(BusinessProfile, { b, related, episodes: getEpisodes(content, opts).filter((e) => (b.episodes ?? []).includes(e.slug) || e.business?.profile === b.slug), crumbs: c }, {
				title: b.seo?.title ?? `${b.name}, ${b.city} | Local Spotlight`,
				description: b.seo?.description ?? b.description,
				image: b.cover,
				ogType: 'article',
				crumbs: c,
				jsonLd: [localBusinessLd(site, b)],
			})
		}
	}

	if (path === '/business/') {
		const c = crumbs({ label: 'For Business', href: path })
		return page(Business, { services: getServices(content), crumbs: c }, {
			title: 'Destin Web Design, Local SEO & Automation | Elevate',
			description: 'Websites, local SEO, social media and automated follow-up for Destin, 30A and Emerald Coast businesses. Request a free growth consultation.',
			image: '/images/business-og.jpg',
			imageAlt: businessImageAlt,
			crumbs: c,
			jsonLd: [...businessServicesLd(site, getServices(content)), faqLd(businessFaqs)],
		})
	}

	if (path === '/business/websites/') {
		const c = crumbs(BIZ, { label: 'Websites', href: path })
		const services = groupServices(getServices(content)).find((g) => g.id === 'web')?.services ?? []
		return page(BusinessWebsites, { services, catalog: content.catalog, crumbs: c }, {
			title: 'Small Business Websites in Destin, FL | Elevate',
			description: 'Mobile-friendly websites for Destin, 30A and Emerald Coast businesses, with hosting and standard maintenance included. Compare two simple plans.',
			image: '/images/business-og.jpg', imageAlt: businessImageAlt,
			crumbs: c,
			jsonLd: [...businessServicesLd(site, services), faqLd(websitesPage.faqs)],
		})
	}

	if (path === '/business/growth-audit/') {
		const c = crumbs(BIZ, { label: 'Free growth audit', href: path })
		return page(BusinessAudit, { crumbs: c }, {
			title: 'Free Online Business Audit in Destin, FL | Elevate',
			description: 'A person reviews your website, local search presence and reviews, then sends you practical suggestions. Free and private for Emerald Coast businesses.',
			image: '/images/business-og.jpg', imageAlt: businessImageAlt,
			crumbs: c,
			jsonLd: [faqLd(auditPage.faqs)],
		})
	}

	const servicePage = Object.values(servicePages).find((p) => p.path === path)
	if (servicePage) {
		const c = crumbs(BIZ, { label: servicePage.crumb, href: path })
		const groups = groupServices(getServices(content)).filter((g) => servicePage.groups.includes(g.id)).sort((a, b) => servicePage.groups.indexOf(a.id) - servicePage.groups.indexOf(b.id))
		const articles = servicePage.articles.map((s) => getPosts(content, now, opts).find((p) => p.slug === s)).filter(Boolean)
		return page(BusinessService, { page: servicePage, groups, articles, crumbs: c }, {
			...servicePage.seo,
			image: '/images/business-og.jpg', imageAlt: businessImageAlt,
			crumbs: c,
			jsonLd: [...businessServicesLd(site, groups.flatMap((g) => g.services)), faqLd(servicePage.faqs)],
		})
	}

	if (path === '/onboarding/') {
		return page(Onboarding, { crumbs: crumbs(BIZ, { label: 'New customers', href: path }) }, { title: `New Customer Checklist | ${site.name}`, description: 'What to have ready before your private intake form arrives, and how to share access safely.', noindex: true })
	}

	if (path === '/partners/') {
		const c = crumbs({ label: 'Partners', href: path })
		return page(Partners, { crumbs: c }, {
			title: `Sponsor & Partner with ${site.name} | Events, Podcast & Community`,
			description: 'Sponsor an event or the podcast, host at your venue, or collaborate with Elevate Destin. Partnerships for businesses, creators, photographers, and community organizations.',
			crumbs: c,
		})
	}

	if (path === '/about/') {
		const c = crumbs({ label: 'About', href: path })
		return page(About, { crumbs: c }, {
			title: `About ${site.name} | Community on the Emerald Coast`,
			description: 'Elevate Destin is a community and lifestyle platform for Destin, 30A, and the Emerald Coast, bringing people together through events, local stories, and giving back.',
			image: getMedia(content, 'ws-10')?.og,
			crumbs: c,
		})
	}

	// ── Elevate Date Nights ──
	const dn = content.dateNights
	const dnVisible = (status) => includeDrafts || status !== 'draft'
	const dnPackages = dn.packages.filter((p) => dnVisible(p.status))
	const dnCampaign = (slug) => dn.campaigns.find((c) => c.slug === slug && dnVisible(c.status))
	const DN = { label: 'Date Nights', href: '/date-nights/' }
	// Branded share image until real property photography exists (design/date-nights-og/make-og.mjs).
	const dnMeta = { fonts: ['serif'], ogType: 'website', image: getMedia(content, 'dn-hot-tub')?.og ?? '/images/date-nights-og.jpg', imageAlt: 'Elevate Date Nights: a private Destin date night for two' }

	if (path === '/date-nights/') {
		const c = crumbs(DN)
		return page(DateNightsLanding, { packages: dnPackages, giftCardsPublished: Boolean(dnCampaign('gift-cards')) }, {
			...dnMeta,
			title: 'Destin Date Night: Private Spa for Two | Elevate',
			description: 'A private Destin date night for two: hot tub, cold plunge, firepit and spa shower, one couple at a time. From $299 per couple.',
			crumbs: c,
			jsonLd: [{
				'@context': 'https://schema.org', '@type': 'ItemList', name: 'Elevate Date Nights experiences',
				itemListElement: dnPackages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.url}/date-nights/${p.slug}/`, name: p.name })),
			}],
		})
	}

	m = path.match(/^\/date-nights\/([a-z0-9-]+)\/$/)
	if (m) {
		const pkg = dnPackages.find((p) => p.slug === m[1])
		if (pkg) {
			const c = crumbs(DN, { label: pkg.name, href: path })
			const price = pkg.price ?? pkg.priceFrom
			return page(PackagePage, { pkg, others: dnPackages.filter((p) => p.id !== pkg.id), crumbs: c }, {
				...dnMeta,
				title: `${pkg.name}: ${pkg.collections ? 'From ' : ''}$${price.toLocaleString('en-US')} Destin Date Night | Elevate`,
				description: `${pkg.summary} ${pkg.durationMinutes ? `${pkg.durationMinutes} minutes, ` : ''}${pkg.collections ? 'from ' : ''}$${price.toLocaleString('en-US')} per couple. A private experience for two adults in Destin, FL.`,
				crumbs: c,
				// Service data only (no address): the business location is intentionally not published.
				jsonLd: [packageServiceLd(site, pkg, isBookable(dn.settings.bookingMode, pkg.status))],
			})
		}
		if (m[1] === 'book') {
			const c = crumbs(DN, { label: 'Reserve', href: path })
			return page(BookPage, { crumbs: c }, { ...dnMeta, title: 'Join the Priority List | Elevate Date Nights', description: 'Be first to reserve a private Date Night experience for two in Destin.', crumbs: c, noindex: true })
		}
		const gc = m[1] === 'gift-cards' && dnCampaign('gift-cards')
		if (gc) {
			const c = crumbs(DN, { label: 'Gift cards', href: path })
			return page(GiftCardsPage, { campaign: gc, crumbs: c, now }, { ...dnMeta, title: 'Date Night Gift Cards in Destin | Elevate Date Nights', description: 'Give the gift of a private spa and romantic evening for two in Destin, Florida.', crumbs: c })
		}
		const val = m[1] === 'valentines' && dnCampaign('valentines')
		if (val) {
			const c = crumbs(DN, { label: "Valentine's", href: path })
			return page(ValentinesPage, { campaign: val, crumbs: c }, { ...dnMeta, title: "Valentine's Day in Destin for Couples | Elevate Date Nights", description: "Plan a private Valentine's evening for two in Destin: the Valentine's Signature Evening.", crumbs: c })
		}
	}

	if (path === '/blog/') {
		const c = crumbs({ label: 'Blog', href: path })
		const posts = getPosts(content, now, opts)
		return page(BlogIndex, { posts, clusters: content.blog.clusters, crumbs: c }, {
			title: `Destin Blog: Date Nights, Things to Do & Local Business | ${site.name}`,
			description: 'Ideas for date nights, things to do in Destin and on 30A, and practical marketing advice for Emerald Coast businesses, from the Elevate Destin team.',
			crumbs: c,
			noindex: posts.length === 0,
			jsonLd: [{ '@context': 'https://schema.org', '@type': 'Blog', '@id': `${site.url}/blog/#blog`, name: `${site.name} Blog`, url: `${site.url}/blog/`, publisher: { '@id': `${site.url}/#organization` } }],
		})
	}

	m = path.match(/^\/blog\/([a-z0-9-]+)\/$/)
	if (m) {
		const posts = getPosts(content, now, opts)
		const post = posts.find((p) => p.slug === m[1])
		if (post) {
			const cluster = getCluster(content, post.cluster)
			const c = crumbs({ label: 'Blog', href: '/blog/' }, { label: post.title, href: path })
			const image = getMedia(content, post.image)
			// Picked in the post's front matter first, then the same topic, then the rest.
			const picked = (post.related ?? []).map((s) => posts.find((p) => p.slug === s)).filter(Boolean)
			const related = [...new Set([...picked, ...posts.filter((p) => p.cluster === post.cluster), ...posts])].filter((p) => p.slug !== post.slug).slice(0, 3)
			return page(BlogPost, { post, body: content.blogBodies?.[post.slug] ?? null, cluster, cta: getCluster(content, post.cta)?.cta, related, crumbs: c }, {
				title: post.seoTitle ?? post.title,
				description: post.description,
				image: image?.og ?? image?.src,
				imageAlt: post.imageAlt ?? image?.alt,
				ogType: 'article',
				crumbs: c,
				jsonLd: [blogPostingLd(site, { ...post, clusterLabel: cluster?.label }, image?.og ?? image?.src), faqLd(post.faqs)],
			})
		}
	}

	if (path === '/privacy/') {
		const c = crumbs({ label: 'Privacy', href: path })
		return page(Privacy, { crumbs: c }, { title: `Privacy | ${site.name}`, description: 'How Elevate Destin handles information you send us through this website.', crumbs: c })
	}

	return { Component: NotFound, props: {}, status: 404, meta: { path, title: `Page not found | ${site.name}`, noindex: true } }
}

/** Every path to prerender. `sitemap: false` pages are built but not listed. */
export function listRoutes(content, now) {
	const routes = [
		{ path: '/', priority: '1.0' },
		{ path: '/events/', priority: '0.9' },
		...getUpcomingEvents(content, now).map((e) => ({ path: `/events/${e.slug}/`, priority: '0.8' })),
		...getPastEvents(content, now).map((e) => ({ path: `/events/${e.slug}/`, priority: '0.7' })),
		{ path: '/podcast/', priority: '0.8' },
		{ path: '/podcast/become-a-guest/', priority: '0.8' },
		...getEpisodes(content).map((e) => ({ path: `/podcast/${e.slug}/`, priority: '0.7', lastmod: e.publishedAt })),
		{ path: '/local-spotlight/', priority: '0.6', sitemap: getBusinesses(content).length > 0 },
		...getBusinesses(content).map((b) => ({ path: `/local-spotlight/${b.slug}/`, priority: '0.6' })),
		{ path: '/business/', priority: '0.9' },
		{ path: '/business/websites/', priority: '0.8' },
		{ path: '/business/growth-audit/', priority: '0.8' },
		...Object.values(servicePages).map((p) => ({ path: p.path, priority: '0.8' })),
		{ path: '/onboarding/', sitemap: false },
		{ path: '/partners/', priority: '0.5' },
		{ path: '/about/', priority: '0.6' },
		{ path: '/blog/', priority: '0.7', sitemap: getPosts(content, now).length > 0 },
		...getPosts(content, now).map((p) => ({ path: `/blog/${p.slug}/`, priority: '0.6', lastmod: p.updated })),
		{ path: '/privacy/', priority: '0.2' },
		// Date Nights: drafts are never listed or built.
		{ path: '/date-nights/', priority: '0.8' },
		...content.dateNights.packages.filter((p) => p.status !== 'draft').map((p) => ({ path: `/date-nights/${p.slug}/`, priority: '0.7' })),
		{ path: '/date-nights/book/', sitemap: false },
		...content.dateNights.campaigns.filter((c) => c.slug && c.status !== 'draft').map((c) => ({ path: `/date-nights/${c.slug}/`, priority: '0.6' })),
		...Object.keys(REDIRECTS).map((path) => ({ path, sitemap: false })),
	]
	return routes.map((r) => ({ sitemap: true, ...r }))
}
