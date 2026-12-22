// Elevate Date Nights: public catalog and page states.
//
// EVERYTHING IN THIS FILE SHIPS TO THE BROWSER. Never add the property address, arrival
// instructions, access codes, owner/family schedules, costs, or margins here. Those live
// server-side (server/ and ops/), see docs/DATE_NIGHT_OPERATIONS.md.
//
// Page/offer states:
//   draft        → not built, not in sitemap or navigation (visible in dev with ?preview)
//   coming-soon  → published; no booking; CTAs go to the priority list
//   waitlist     → published; priority list / request availability only
//   live         → published; booking enabled. Only allowed when every launch gate in
//                  ops/launch-readiness.json is confirmed (the build enforces this).

export const dateNights = {
	brand: 'Elevate Date Nights',
	// Overall booking mode. Keep 'coming-soon' until launch clearance is documented.
	bookingMode: 'coming-soon',
	location: 'Destin, Florida',
	audience: 'A private, hourly experience for two adults (21+). Not overnight accommodation.',

	hero: {
		title: 'A Private Destin Date Night, Entirely Yours.',
		text: 'A private spa and romantic retreat for two in Destin, Florida: a hot tub, a cold plunge, a firepit, and an evening set up before you arrive, for one couple at a time.',
		// Approved property photo/video ids from src/content/media/date-nights.js (none approved yet).
		image: null,
		video: null,
	},

	// Homepage feature section copy.
	homeFeature: {
		title: 'An Evening That’s Entirely Yours.',
		text: 'Escape the ordinary with a private spa and romantic experience designed exclusively for two. Unwind, reconnect, and create unforgettable memories in the heart of Destin.',
		cta: 'Explore Date Nights',
	},

	// Second Skin Boudoir is an independent business and the photography partner.
	photographyPartner: {
		name: 'Second Skin Boudoir',
		url: 'https://secondskinboudoir.com/', // verified 2026-12-22
		couplesUrl: 'https://secondskinboudoir.com/destin-boudoir-getaway', // mentions couples sessions; verified 2026-12-22
	},
}

// Amenities. `approved: true` only once installed, tested, and approved for guest use.
// Unapproved amenities are hidden from the amenity grid, and no package that includes
// one can go live (enforced by the content validator).
export const amenities = [
	{ id: 'hot-tub', name: 'Private hot tub', text: 'Warm water under the open sky, reserved for the two of you.', outdoor: true, approved: true },
	{ id: 'cold-plunge', name: 'Cold plunge', text: 'A crisp contrast to the hot tub, for the fire-and-ice ritual.', outdoor: true, approved: true },
	{ id: 'spa-shower', name: 'Spa shower', text: 'A spacious shower to rinse, reset, and linger.', outdoor: false, approved: true },
	{ id: 'massage-chair', name: 'Massage chair', text: 'Settle in and let the tension of the week go.', outdoor: false, approved: true },
	{ id: 'firepit', name: "Firepit and s'mores", text: "A crackling fire, and everything you need for s'mores.", outdoor: true, approved: true },
	{ id: 'led-lighting', name: 'Ambient LED lighting', text: 'Warm, low lighting set for the mood of the evening.', outdoor: false, approved: true },
	{ id: 'music', name: 'Music and house speakers', text: 'Your soundtrack, through speakers throughout the space.', outdoor: false, approved: true },
	{ id: 'robes', name: 'Robes and towels', text: 'Soft robes and fresh towels, ready when you arrive.', outdoor: false, approved: true },
	{ id: 'charcuterie', name: 'Charcuterie and strawberries', text: 'A charcuterie board and fresh strawberries, set out for the two of you.', outdoor: false, approved: true, packages: ['signature-evening', 'boudoir-night'] },
	{ id: 'couples-photography', name: 'Professional couples photography', text: 'A short professional session, so you leave with photos of the night.', outdoor: false, approved: true, packages: ['signature-evening', 'boudoir-night'] },
	{ id: 'led-candle-fireplace', name: 'LED candle fireplace', text: 'A glowing candle fireplace for the evening.', outdoor: false, approved: true, packages: ['signature-evening', 'boudoir-night'] },
]

const FIRE_AND_ICE_INCLUDES = ['hot-tub', 'cold-plunge', 'spa-shower', 'massage-chair', 'firepit', 'led-lighting', 'music', 'robes']

export const packages = [
	{
		id: 'fire-and-ice',
		slug: 'fire-and-ice',
		status: 'coming-soon',
		name: 'Fire & Ice Ritual',
		price: 299,
		durationMinutes: 90,
		summary: 'Ninety minutes of contrast and calm: the hot tub, the cold plunge, the fire, and each other.',
		description: [
			'Move between warm water and a bracing cold plunge, rinse off in the spa shower, and finish by the firepit with something sweet. The space is set before you arrive and it is yours alone for the full ninety minutes.',
			'It is the simplest way to step out of a busy week, together.',
		],
		includes: FIRE_AND_ICE_INCLUDES,
		includeLabels: ['Private hot tub', 'Cold plunge', 'Spa shower', 'Massage chair', "Firepit and s'mores", 'Ambient lighting', 'House music', 'Robes and towels'],
		cta: 'Reserve Your Ritual',
		slotRule: 'any', // can be booked in any slot that lists it
		guests: 2,
	},
	{
		id: 'signature-evening',
		slug: 'signature-evening',
		status: 'coming-soon',
		name: 'Signature Evening',
		price: 599,
		durationMinutes: 150,
		recommended: true,
		summary: 'The full evening: everything in Fire & Ice, an extra hour, charcuterie and strawberries, and a short professional photo session.',
		description: [
			'Our Signature Evening adds time and the details that turn a night out into an occasion: a charcuterie board with fresh strawberries, the glow of an LED candle fireplace, and a 15-minute couples photo session with our photography partner, Second Skin Boudoir, so you have something to keep.',
			'Two and a half hours, entirely yours.',
		],
		includes: [...FIRE_AND_ICE_INCLUDES, 'led-candle-fireplace', 'charcuterie', 'couples-photography'],
		includeLabels: ['Everything in the Fire & Ice Ritual', 'An additional hour', 'LED candle fireplace', 'Charcuterie and strawberries', 'A 15-minute professional couples photo session', 'Ten edited photographs'],
		photoSession: { minutes: 15, editedPhotos: 10 },
		// "$250 value" comparison: publish only after substantiation and approval.
		photoValue: { amount: 250, approved: false },
		dietaryInfo: true,
		cta: 'Reserve Your Evening',
		slotRule: 'final', // last slot of the day only
		guests: 2,
	},
	{
		id: 'boudoir-night',
		slug: 'boudoir',
		status: 'coming-soon',
		name: 'Boudoir Night',
		priceFrom: 1199,
		// UNRESOLVED: the proposed 7:30–10:30 PM slot (180 min) cannot hold the 150-minute
		// Signature Evening plus a 60-minute shoot (210 min). Keep null until the itinerary is
		// approved; the booking engine refuses to schedule a package without a duration.
		durationMinutes: null,
		durationDecision: 'unresolved',
		shootMinutes: 60,
		shootFirst: true,
		maxPerDay: 1,
		summary: 'Our most intimate experience: a private couples boudoir session with Second Skin Boudoir, followed by your Signature Evening.',
		description: [
			'Boudoir Night begins with a professionally guided couples photography session with Second Skin Boudoir, our independent photography partner. Afterward, the evening slows down: the spa, charcuterie and strawberries, and the rest of the Signature Evening, just for the two of you.',
			'Only one Boudoir Night is offered per day.',
		],
		includes: [...FIRE_AND_ICE_INCLUDES, 'led-candle-fireplace', 'charcuterie', 'couples-photography'],
		collections: [
			{ id: 'essentials', name: 'Essentials', price: 1199, items: ['60-minute couples boudoir photography session', '10 professionally edited images', 'Signature Evening inclusions'] },
			{ id: 'collection', name: 'Collection', price: 1599, recommended: true, items: ['60-minute couples boudoir photography session', '25 professionally edited images', 'Signature Evening inclusions'] },
			{ id: 'luxe', name: 'Luxe', price: 2099, items: ['60-minute couples boudoir photography session', 'Full curated edited image gallery', '10x10 printed album', 'Signature Evening inclusions'] },
		],
		consent: 'Both adults complete separate, informed photography consent. Permission to use any image for marketing is optional and never a condition of booking.',
		dietaryInfo: true,
		cta: 'Request Boudoir Night',
		slotRule: 'final',
		guests: 2,
	},
]

// Enhancements. `timing`: 'prepaid' (bought with the booking) or 'post-session' (bought after photos are delivered).
// `extraMinutes` extends the reservation and must pass the scheduling rules; `requires` lists fulfillment needs.
export const addOns = [
	{ id: 'boudoir-mini', name: 'Boudoir Mini', price: 299, extraMinutes: 30, eligible: ['signature-evening'], timing: 'prepaid', requires: ['photographer'], status: 'coming-soon' },
	{ id: 'keepsake-photography', name: 'Keepsake Photography', detail: '15 minutes, 10 edited photos', price: 149, extraMinutes: 15, eligible: ['fire-and-ice'], timing: 'prepaid', requires: ['photographer'], grants: 'couples-photography', status: 'coming-soon' },
	{ id: 'extra-hour', name: 'Extra Hour', price: 150, extraMinutes: 60, eligible: ['fire-and-ice', 'signature-evening'], timing: 'prepaid', requires: ['schedule'], status: 'coming-soon' },
	{ id: 'firepit-cinema', name: 'Firepit Cinema', detail: 'Sign in to your own streaming account; we never store passwords.', price: 100, extraMinutes: 0, eligible: ['fire-and-ice', 'signature-evening', 'boudoir-night'], timing: 'prepaid', requires: ['projector'], status: 'coming-soon' },
	{ id: 'led-candle-fireplace', name: 'LED Candle Fireplace', price: 75, extraMinutes: 0, eligible: ['fire-and-ice', 'signature-evening', 'boudoir-night'], provides: 'led-candle-fireplace', timing: 'prepaid', requires: [], status: 'coming-soon' },
	{ id: 'charcuterie', name: 'Charcuterie and Strawberries', price: 95, extraMinutes: 0, eligible: ['fire-and-ice'], provides: 'charcuterie', timing: 'prepaid', requires: [], status: 'coming-soon' },
	{ id: 'additional-photos', name: 'Additional Edited Photos', price: 25, priceUnit: 'each', extraMinutes: 0, eligible: ['signature-evening', 'fire-and-ice'], requiresPhotography: true, timing: 'post-session', requires: [], status: 'coming-soon' },
	{ id: 'full-gallery', name: 'Full Curated Photo Gallery', price: 149, extraMinutes: 0, eligible: ['signature-evening', 'fire-and-ice'], requiresPhotography: true, timing: 'post-session', requires: [], status: 'coming-soon' },
]

// Public availability template (times only). Actual operating dates are chosen by the owner
// in the admin system and are never stored in this file.
export const availabilityTemplate = {
	timeZone: 'America/Chicago',
	resetMinutes: 45,
	outdoorQuietTime: '22:00',
	latestEnd: '23:00', // nothing runs past this; no overnight stays
	allowExtensionIntoOpenSlot: false,
	weekdays: {
		friday: { enabled: true, slots: [
			{ start: '15:00', packages: ['fire-and-ice'] },
			{ start: '17:15', packages: ['fire-and-ice'] },
			{ start: '19:30', packages: ['signature-evening', 'boudoir-night'], final: true },
		] },
		saturday: { enabled: true, slots: [
			{ start: '15:00', packages: ['fire-and-ice'] },
			{ start: '17:15', packages: ['fire-and-ice'] },
			{ start: '19:30', packages: ['signature-evening', 'boudoir-night'], final: true },
		] },
		// Optional, demand-based.
		thursday: { enabled: false, slots: [
			{ start: '17:15', packages: ['fire-and-ice'] },
			{ start: '19:30', packages: ['signature-evening', 'boudoir-night'], final: true },
		] },
	},
}

export const bookingTerms = {
	status: 'draft', // all terms need review before live booking
	items: [
		'Two adult guests, ages 21 and older.',
		'Full payment at booking.',
		'An online waiver, completed by both guests before arrival.',
		'Private arrival instructions are sent after your booking is confirmed.',
		'Full refund with at least 48 hours’ notice; cancellations inside 48 hours receive a credit.',
		'A $250 refundable damage authorization.',
		'BYOB. Glassware and an ice bucket are provided.',
		'Outdoor quiet hours begin at 10:00 PM.',
		'No overnight stays.',
	],
}

export const occasions = [
	'Anniversaries', 'Birthdays', 'Romantic surprises', 'Proposals', 'Valentine’s Day',
	'Couples getaways', 'Special celebrations', 'An evening away from everyday responsibilities',
]

export const campaigns = [
	{
		id: 'founding-couples',
		status: 'draft', // publish only after launch authorization
		title: 'Be One of Our Founding Couples',
		text: 'Celebrate the launch of Elevate Date Nights with an introductory Fire & Ice Ritual for $229. Available for our first ten couples.',
		package: 'fire-and-ice',
		price: 229,
		limit: 10, // counted server-side from confirmed reservations
		startsAt: null,
		endsAt: null,
	},
	{
		id: 'valentines-2027',
		slug: 'valentines',
		status: 'draft',
		title: 'Valentine’s at Elevate Date Nights',
		dates: { start: '2027-02-12', end: '2027-02-15' },
		releaseDate: '2027-01-10',
		offers: [
			{ package: 'signature-evening', name: 'Valentine’s Signature Evening', price: 649 },
			{ package: 'boudoir-night', name: 'Boudoir Night collections', price: null },
		],
		standardFireAndIce: false, // no standard Fire & Ice unless manually enabled
	},
	{
		id: 'holiday-gift-cards-2026',
		slug: 'gift-cards',
		status: 'draft',
		title: 'Give the Gift of a Date Night',
		endsAt: '2026-12-24',
		salesEnabled: false, // paid sales stay off until cleared; the page collects interest instead
		cards: [
			{ id: 'fire-and-ice', label: 'Fire & Ice Ritual', amount: 299 },
			{ id: 'signature-evening', label: 'Signature Evening', amount: 599 },
			{ id: 'boudoir-night', label: 'Boudoir Night', amountFrom: 1199 },
		],
		customValue: { enabled: false, min: null, max: null },
	},
]

// Date Night FAQ (shown on the landing page).
export const dateNightFaqs = [
	['How much does it cost?', 'Prices are per couple: the Fire & Ice Ritual is $299 for 90 minutes and the Signature Evening is $599 for two and a half hours. Boudoir Night collections start at $1,199.'],
	['Is this overnight accommodation?', 'No. Elevate Date Nights is an hourly private experience for two adults, 21 and older. There are no overnight stays.'],
	['How private is it?', 'Completely. Only one couple uses the space at a time, and the location is shared privately with confirmed guests only.'],
	['Can we book it now?', 'Not yet. Reservations are not open. Join the priority list and we will contact you personally when they are. Joining is free and nonbinding.'],
	['What is included?', 'Each experience lists its inclusions above. Robes, towels, glassware, and an ice bucket are always provided.'],
	['What should we wear?', 'Bring swimwear for the hot tub and cold plunge, and something comfortable for the rest of the evening. Robes are provided.'],
	['Is photography included?', 'The Signature Evening includes a 15-minute couples photo session with ten edited photos, taken by our photography partner, Second Skin Boudoir. Boudoir Night includes a couples boudoir session with our photography partner, Second Skin Boudoir. Using any photo for marketing is always optional.'],
	['Is food included?', 'The Signature Evening and Boudoir Night include a charcuterie board with fresh strawberries, and it can be added to the Fire & Ice Ritual. We do not serve dinner. You can share dietary needs and food allergies when you book.'],
	['Can we bring drinks?', 'Yes, it is BYOB. Glassware and an ice bucket are provided.'],
	['What is the cancellation policy?', 'Our proposed policy is a full refund with at least 48 hours’ notice and a credit for later cancellations. Final terms will be shared before booking opens.'],
	['How do we get there?', 'Private arrival instructions are sent after your booking is confirmed.'],
]

// Landing page: who the evening is for. Kept short; each one answers "is this for us?"
export const whoFor = [
	{ title: 'Anniversaries', text: 'Mark the year with an evening that is about the two of you, not a crowded dining room. The Signature Evening adds photos to keep.' },
	{ title: 'Birthdays', text: 'A surprise that feels personal: the space is set before you arrive, and the night belongs to the person you are celebrating.' },
	{ title: 'A vacation night', text: 'Visiting Destin? Trade one restaurant night for something you cannot do at the condo or the hotel pool. Dinner before, or after.' },
	{ title: 'Locals’ night out', text: 'For couples who live here and rarely get a night off. Book the sitter, skip the tourist spots, and slow down for a few hours.' },
]

// Landing page: how the evening flows. A suggested rhythm, not a schedule; guests move at their own pace.
export const eveningFlow = [
	{ title: 'Arrive to a space that is ready', text: 'Lights are low, music is on, and robes and towels are waiting. Private arrival details are sent after your reservation is confirmed.' },
	{ title: 'Hot tub and cold plunge', text: 'Move between warm water and a bracing cold plunge, as many rounds as you like. Bring swimwear.' },
	{ title: 'Reset', text: 'Rinse off in the spa shower, then take turns in the massage chair.' },
	{ title: 'By the fire', text: 'Finish at the firepit with s’mores and your own drinks. It is BYOB, with glassware and an ice bucket provided.' },
	{ title: 'Signature Evening extras', text: 'An extra hour, charcuterie and strawberries by the LED candle fireplace, and a 15-minute couples photo session with ten edited photos.', packages: ['signature-evening'] },
]

// Landing page gallery: media ids from src/content/media/date-nights.js, in display order.
// Slots without an approved, processed photo are hidden on the live site.
export const gallery = [
	{ id: 'dn-hot-tub', label: 'Hot tub' },
	{ id: 'dn-firepit', label: 'Firepit' },
	{ id: 'dn-string-lights', label: 'String lights' },
	{ id: 'dn-cold-plunge', label: 'Cold plunge' },
	{ id: 'dn-spa-shower', label: 'Spa shower' },
	{ id: 'dn-massage-chair', label: 'Massage chair' },
	{ id: 'dn-interior', label: 'Interior lounge' },
	{ id: 'dn-charcuterie', label: 'Charcuterie' },
]
