// Site-wide settings. Edit here; every page reads from this file.
import { env } from '../lib/env.js'

const INSTAGRAM_HANDLE = 'elevatedestin'
const httpsUrl = (v) => (/^https:\/\/[^\s]+$/.test(v ?? '') ? v : null)

// The public name of the business side. A proposed label, not a legal entity; change it here to change it everywhere.
const BUSINESS_BRAND = 'Elevate Destin for Business'

export const site = {
	name: 'Elevate Destin',
	// www is the primary domain on Vercel (the bare domain redirects to it), so canonicals, og:url,
	// the sitemap, and structured data always use www, even if VITE_SITE_URL is set to the bare domain.
	url: (env.VITE_SITE_URL || 'https://www.elevatedestin.com').replace(/\/$/, '').replace(/^https?:\/\/elevatedestin\.com$/, 'https://www.elevatedestin.com'),
	tagline: 'Good People. Better Connections.',
	description: 'Discover the people, businesses, and experiences that make the Emerald Coast extraordinary. Social events, local stories, and community in Destin, 30A, and beyond.',
	region: 'Destin, 30A & the Emerald Coast',
	areaServed: ['Destin', 'Miramar Beach', 'Santa Rosa Beach', '30A', 'Fort Walton Beach', 'Niceville'],
	defaultOgImage: '/media/events/white-social-2026/ws-10-og.jpg',
	contactEmail: env.VITE_CONTACT_EMAIL || null, // Shown as a fallback contact when set.
	businessBrand: BUSINESS_BRAND,
	// Public GoHighLevel calendar links, shown after a form is sent successfully. Hidden until set.
	booking: { podcast: httpsUrl(env.VITE_BOOKING_URL_PODCAST), business: httpsUrl(env.VITE_BOOKING_URL_BUSINESS) },

	instagram: {
		handle: INSTAGRAM_HANDLE,
		profileUrl: `https://www.instagram.com/${INSTAGRAM_HANDLE}/`,
		dmUrl: `https://ig.me/m/${INSTAGRAM_HANDLE}`,
		// The Instagram community group invitation (the primary "Join the Community" CTA).
		// Preserved from the original site. If it ever stops working, update it here.
		communityInviteUrl: 'https://ig.me/j/ENzCLTbCvCcuTiFY/',
	},

	// Add other channels as they launch; null entries are hidden.
	socials: [
		{ id: 'instagram', label: 'Instagram', url: `https://www.instagram.com/${INSTAGRAM_HANDLE}/` },
		{ id: 'tiktok', label: 'TikTok', url: null },
		{ id: 'youtube', label: 'YouTube', url: null },
		{ id: 'facebook', label: 'Facebook', url: null },
	],

	// Main navigation. Set visible: false to hide an item until it is ready.
	navigation: [
		{ label: 'Events', href: '/events/', visible: true },
		{ label: 'Beyond the Beach', href: '/podcast/', visible: true },
		{ label: 'Discover Local', href: '/local-spotlight/', visible: true },
		{ label: 'About', href: '/about/', visible: true },
		{ label: 'Blog', href: '/blog/', visible: true },
		{ label: 'For Businesses', href: '/business/', visible: true, highlight: true },
	],
	// Navigation on the business pages.
	businessNavigation: [
		{ label: 'Services', href: '/business/#services' },
		{ label: 'Websites', href: '/business/websites/' },
		{ label: 'Automation', href: '/business/automation/' },
		{ label: 'Marketing', href: '/business/marketing/' },
		{ label: 'Free Growth Audit', href: '/business/growth-audit/' },
		{ label: 'Founder', href: '/business/#founder' },
	],

	divisions: [
		{
			id: 'social',
			name: 'Elevate Social',
			line: 'Meet new people and experience more.',
			text: 'Social nights, themed parties, private gatherings, and coastal experiences built around good company and giving back.',
			href: '/events/',
			cta: 'See events',
			image: 'ws-03',
		},
		{
			id: 'date-nights',
			name: 'Elevate Date Nights',
			line: 'An evening that is entirely yours.',
			text: 'A private spa and romantic retreat for two in Destin, designed for couples who want to disconnect and reconnect.',
			href: '/date-nights/',
			cta: 'Explore Date Nights',
			// White Social guests standing in until property photography exists (see DATE_NIGHT_MEDIA_GUIDE.md).
			image: 'ws-22',
		},
		{
			id: 'media',
			name: 'Elevate Media',
			line: 'Discover the stories behind our community.',
			text: 'A video podcast, business spotlights, and short-form stories about the people who make the Emerald Coast what it is.',
			href: '/podcast/',
			cta: 'Explore the podcast',
			image: 'ws-28',
		},
		{
			id: 'business',
			name: BUSINESS_BRAND,
			line: 'More customers. Less busywork.',
			text: 'Websites, marketing, local SEO, payments, and automation for local businesses, from people who live and work here.',
			href: '/business/',
			cta: 'Grow your business',
			image: 'ws-24',
		},
	],
}

const aaron = {
	name: 'Aaron Gendle',
	image: { src: '/images/podcast-host.webp', width: 304, height: 440, alt: 'Aaron Gendle, smiling, in a gray blazer, dark vest and white shirt' },
}

// Shown on /business/, just before the FAQ and consultation form.
export const businessLead = {
	...aaron,
	headline: '20 years in tech, now working for local business.',
	bio: [
		"I've spent 20 years in technology, from writing software to leading data and AI teams, much of it in insurance and financial services.",
		"I've connected systems that didn't talk to each other, automated work people were doing by hand, and built AI tools that answer questions and save time.",
		`${BUSINESS_BRAND} brings that experience to local owners, in plain English and at a size that makes sense for you.`,
	],
	credentials: 'M.S. in Systems Engineering, National University. Big Data and Social Analytics Certificate, MIT.',
}

export const podcastSettings = {
	// Working title. Change it here and it updates everywhere.
	name: 'Beyond the Beach',
	fullName: 'Beyond the Beach: An Elevate Destin Podcast',
	tagline: 'The people, stories, and businesses behind the Emerald Coast.',
	description: 'A video podcast where we sit down with local business owners, entrepreneurs, and interesting personalities, so our community can get to know the people behind the places they love.',
	status: 'coming-soon', // 'coming-soon' | 'live'
	// What guests receive. Shown only when `confirmed` is true, so nothing is promised before you've agreed you can deliver it.
	guestOffer: {
		confirmed: false,
		items: ['The full edited interview', 'Three short clips, when the recording allows', 'A business profile on elevatedestin.com', 'Links and files you can share yourself'],
	},
	// Host profiles: { id, name, headline, bio: [paragraphs], image: { src, width, height, alt } }
	// `name` is optional. Leave it empty and the page shows the headline on its own.
	hosts: [
		{
			...aaron,
			id: 'host',
			headline: 'A career in tech. A soft spot for a good story.',
			bio: [
				"Before this show, I hosted the Daily Authors podcast and interviewed more than 100 authors. I've been on the other side of the page too, writing a book.",
				"My day job has always been technology. I've spent my entire career in tech and data, and now I specialize in AI and automation.",
				"Now I'm turning the microphone toward home, to the people building something on the Emerald Coast.",
			],
		},
	],
	// Add platform links once the show is live: { label: 'YouTube', url }
	platforms: [],
}
