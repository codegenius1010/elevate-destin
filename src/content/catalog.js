// Website plans: names and scope. Prices live in content-store/catalog.json and are built in only once
// approved (see server/integration/public-catalog.js). Without a price, pages say "Request a quote".
/* global __CATALOG__ */
export const catalog = typeof __CATALOG__ === 'undefined' ? null : __CATALOG__

export const websitePlans = [
	{
		id: 'website-growth',
		name: 'Website Growth',
		recommended: true,
		tagline: 'For businesses with several services or areas to explain.',
		scope: ['Up to five standard pages', 'Everything in Website Essentials', 'Lead capture form that goes to your inbox', 'A map, where it helps customers', 'Simple visitor analytics', 'Standard content updates'],
	},
	{
		id: 'website-essentials',
		name: 'Website Essentials',
		tagline: 'For businesses that need one clear, professional page.',
		scope: ['One mobile-friendly page', 'Hosting and a secure (SSL) connection', 'Click-to-call and contact details', 'Basic search engine setup', 'Standard content updates'],
	},
]
export const PLAN_OPTIONS = [
	...websitePlans.map((p) => ({ value: p.id, label: p.name })),
	{ value: 'not-sure', label: 'Not sure yet' },
]
export const priceOf = (cat, id) => cat?.prices?.[id] ?? null

/** Lowest website price, and whether setup is $0 on every plan. Null unless every plan has a price. */
export function websitePricing(cat) {
	const prices = websitePlans.map((p) => priceOf(cat, p.id))
	if (!prices.every(Boolean)) return null
	return { from: Math.min(...prices.map((p) => p.monthly)), noSetup: prices.every((p) => p.setup === 0) }
}
