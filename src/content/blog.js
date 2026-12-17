// Blog: topic clusters and their calls to action. Posts are written in markdown in
// src/content/blog/posts/ and compiled by scripts/build-blog.mjs (see docs/BLOG_GUIDE.md).
// Every cluster maps to a business offering, so every article sends readers somewhere useful.
import posts from './blog/generated/posts.js'

export const blogClusters = [
	{
		id: 'date-nights',
		label: 'Date Nights & Romance',
		intro: 'Romantic ideas, couples getaways, and special-occasion planning on the Emerald Coast.',
		cta: {
			title: 'Want an evening that is entirely yours?',
			text: 'Elevate Date Nights is a private spa and romantic retreat for two in Destin: hot tub, cold plunge, firepit, and charcuterie for two.',
			href: '/date-nights/',
			label: 'Explore Date Nights',
			track: 'blog_cta_date_nights',
		},
	},
	{
		id: 'social',
		label: 'Events & Things to Do',
		intro: 'What to do in Destin, 30A, and around the Emerald Coast, season by season.',
		cta: {
			title: 'Meet good people on the Emerald Coast',
			text: 'Elevate Destin hosts social nights, themed parties, and community events across Destin and 30A.',
			href: '/events/',
			label: 'See upcoming events',
			track: 'blog_cta_events',
		},
	},
	{
		id: 'business',
		label: 'Local Business Growth',
		intro: 'Practical marketing, website, and local search advice for Emerald Coast business owners.',
		cta: {
			title: 'Get a free business growth consultation',
			text: 'Websites, social media, local SEO, payments, and automation for Destin and Emerald Coast businesses, from people who live and work here.',
			href: '/business/#consultation',
			label: 'Request a free consultation',
			track: 'blog_cta_business',
		},
	},
	{
		id: 'community',
		label: 'Local Stories',
		intro: 'The people, places, and businesses behind the Emerald Coast.',
		cta: {
			title: 'Know a local story worth telling?',
			text: 'Our video podcast features the business owners and personalities who make the Emerald Coast what it is.',
			href: '/podcast/become-a-guest/',
			label: 'Apply to be a guest',
			track: 'blog_cta_podcast',
		},
	},
]

export { posts }
