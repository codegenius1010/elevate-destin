// Events. See docs/CONTENT_MANAGEMENT_GUIDE.md for every field.
//
// status: 'draft' (never rendered in production, not in the sitemap) | 'published'
// An event is "past" once its date is before the build date, so it moves from
// Upcoming to Past Events automatically on the next build; its page becomes a recap.
//
// PRIVACY: for location.visibility 'private', never add an address. The content
// validator fails the build if you do. Content files ship to the browser.

export const events = [
	{
		slug: 'new-years-eve-2026',
		status: 'published',
		title: "New Year's Eve at Elevate",
		shortTitle: "New Year's Eve",
		kicker: 'Up next',
		date: '2026-12-31',
		time: null, // e.g. '8:00 PM – 1:00 AM' once confirmed
		introHeading: ['Ring in the new year', 'with us.'],
		summary: "Ring in 2027 with the Elevate Destin community at an intimate New Year's Eve house party.",
		description: [
			"We're closing out our first year the best way we know how: good people, good music, and a countdown to midnight together.",
			'This one is a private house party, so the details go to our community first. Join the Instagram community to hear when invitations open.',
		],
		location: {
			visibility: 'private',
			publicLabel: 'Private residence on the Emerald Coast',
			note: 'The address is shared only with invited guests.',
		},
		// Planned experience. Shown as "what we're planning" until confirmed is set to true.
		highlights: {
			confirmed: false,
			items: [
				'An upscale private home',
				'Great people from the Elevate community',
				'Ambient LED and outdoor lighting',
				'Firepit',
				'Music',
				'Photos to remember the night',
				'Midnight celebration',
			],
		},
		rsvpUrl: null, // Do not add until RSVPs are actually open.
		cover: { image: 'nye-artwork' }, // Original NYE artwork (src/content/media/nye-2026.js). Don't reuse photos from other events as if they were from this one.
		gallery: null,
		videos: [],
		sponsors: [],
		entertainment: [],
		photographer: null,
		impact: null,
		related: ['white-social-2026'],
	},
	{
		slug: 'white-social-2026',
		status: 'published',
		title: 'The White Social',
		shortTitle: 'The White Social',
		kicker: 'Our first event',
		tagline: 'A Night for a Cause',
		date: '2026-12-12',
		time: null,
		introHeading: ['Good people. Good cause.', 'One great night.'],
		summary: "Our first event: an all-white holiday social at Harry T's Lighthouse in Destin that brought people together and collected toys for local kids.",
		description: [
			"On December 12, 2026, Elevate Destin hosted its very first event. Guests dressed in white, came solo or with friends, and filled Harry T's Lighthouse in Destin for a night of music, conversation, and new connections.",
			'The White Social was a holiday social with a purpose. Guests brought new toys for children supported by the Emerald Coast Children’s Advocacy Center, so a great night out also did some good.',
		],
		recapIntro: 'Here is how our first night came together, captured by Breanne Ponack Photography.',
		location: {
			visibility: 'public',
			venue: "Harry T's Lighthouse",
			city: 'Destin',
			region: 'FL',
			country: 'US',
			address: null, // Venue street address is optional; add it only if you want it shown.
		},
		highlights: {
			confirmed: true,
			items: [
				'An all-white dress code, from dressed-up to coastal casual',
				'DJ sets from IZECK (@izeckmusicofficial) and DJTYPER (@djtyper)',
				'Professional photos by Breanne Ponack Photography',
				'A holiday toy drive for local kids',
			],
		},
		rsvpUrl: null,
		cover: { image: 'ws-10' },
		gallery: 'white-social-2026',
		videos: ['ws-highlight-reel', 'ws-dance-floor'],
		// Add verified sponsors only, with documented approval. url, urlLabel (link text; defaults to the domain),
		// instagram (bare handle, no @) and logo are optional:
		// { name, url: 'https://...', instagram: 'handle', logo: '/media/events/white-social-2026/sponsors/<file>', approved: true }
		sponsors: [
			{ name: 'Terra Handcrafted', url: 'https://terrahandcrafted.com', instagram: 'terrahandcrafted', approved: true },
			{ name: 'Filter Esthetics 30A', url: 'https://hellorevelle.com/professionals/riann-farquhar-fl', urlLabel: 'Booking page', instagram: 'filter_esthetics_30a', approved: true },
			{ name: 'Om Relaxation Spa', url: 'https://omrelaxationspa.com', instagram: 'omrelaxationspa', approved: true },
			{ name: 'Destin Weight Loss & Wellness', url: 'https://destinweightlossandwellness.com', instagram: 'destinweightlossandwellness2.0', approved: true },
			{ name: 'Studio Thirty A', url: 'https://yogastudio30a.com', instagram: 'yogastudiothirtya', approved: true },
			{ name: 'Crab Island Cruises', url: 'https://crabislandcruises.com', instagram: 'crabisland_cruises', approved: true },
			{ name: 'Second Skin Boudoir', url: 'https://secondskinboudoir.com', instagram: 'secondskinboudoir', approved: true },
		],
		entertainment: [
			{ name: 'IZECK', role: 'DJ', instagram: 'izeckmusicofficial', url: 'https://www.instagram.com/izeckmusicofficial/' },
			{ name: 'DJTYPER', role: 'DJ', instagram: 'djtyper', url: 'https://www.instagram.com/djtyper/' },
		],
		photographer: {
			name: 'Breanne Ponack Photography',
			instagram: 'breanneponackphotography',
			url: 'https://www.instagram.com/breanneponackphotography/',
		},
		impact: 'eccac-toy-drive-2026',
		related: ['new-years-eve-2026'],
	},
]
