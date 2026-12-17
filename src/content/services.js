// Elevate Business services.
// status: 'available' | 'coming-soon' | 'hidden'
// Never add pricing, savings claims, rates, or partner names until approved in writing.
// `page` is reserved for future dedicated landing pages (e.g. '/business/websites/').

export const services = [
	{
		id: 'websites',
		status: 'available',
		icon: 'monitor',
		title: 'Website Development',
		summary: 'Modern, mobile-friendly websites built to turn visitors into customers.',
		points: ['Custom design for your brand', 'Fast, mobile-first, and search-ready', 'Clear calls to action and lead capture'],
		page: null,
	},
	{
		id: 'merchant-services',
		status: 'coming-soon',
		icon: 'credit-card',
		title: 'Merchant Services',
		summary: 'Payment processing solutions and a complimentary review of what you pay to process cards today.',
		points: ['Complimentary processing cost review', 'In-store, online, and mobile payments', 'Straightforward guidance, no pressure'],
		note: 'Our merchant services offering is launching soon. You can request a processing review now.',
		page: null,
	},
	{
		id: 'social-media',
		status: 'available',
		icon: 'clapperboard',
		title: 'Social Media Marketing',
		summary: 'Content strategy, short-form video, content creation, publishing, and social media management.',
		points: ['Content strategy and calendars', 'Short-form video and photography', 'Publishing and community management'],
		page: null,
	},
	{
		id: 'local-seo',
		status: 'available',
		icon: 'map-pin',
		title: 'Local SEO',
		summary: 'Google Business Profile optimization and better visibility when locals search for what you offer.',
		points: ['Google Business Profile optimization', 'Local search visibility', 'Reviews and listings guidance'],
		page: null,
	},
	{
		id: 'ai-automation',
		status: 'available',
		icon: 'sparkles',
		title: 'AI and Business Automation',
		summary: 'Save time and follow up with every lead, automatically.',
		points: ['Automated lead follow-up', 'Appointment scheduling', 'Missed-call text-back', 'Workflow automation and reporting'],
		page: null,
	},
	{
		id: 'website-management',
		status: 'available',
		icon: 'server',
		title: 'Website Management',
		summary: 'Hosting, maintenance, updates, and ongoing support, so your site keeps working while you run your business.',
		points: ['Reliable hosting', 'Updates and maintenance', 'Ongoing support'],
		page: null,
	},
]
