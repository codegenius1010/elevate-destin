// ARCHIVED 2026-12-24. Not part of the website: nothing in src/ may import this file.
// tests/booking.test.mjs uses it to keep the booking engine's rules for this package covered.
// To bring the experience back, see README.md in this folder.

export const boudoirNight = {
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
	includes: ['hot-tub', 'cold-plunge', 'spa-shower', 'massage-chair', 'firepit', 'led-lighting', 'music', 'robes', 'led-candle-fireplace', 'charcuterie', 'couples-photography'],
	includeLabels: ['Couples boudoir session with Second Skin Boudoir', 'Signature Evening inclusions', 'One Boudoir Night per day'],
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
}

export const boudoirMini = { id: 'boudoir-mini', name: 'Boudoir Mini', price: 299, extraMinutes: 30, eligible: ['signature-evening'], timing: 'prepaid', requires: ['photographer'], status: 'coming-soon' }

export const photographyPartner = {
	name: 'Second Skin Boudoir',
	url: 'https://secondskinboudoir.com/', // verified 2026-12-22
	couplesUrl: 'https://secondskinboudoir.com/destin-boudoir-getaway', // mentions couples sessions; verified 2026-12-22
}

export const giftCard = { id: 'boudoir-night', label: 'Boudoir Night', amountFrom: 1199 }
export const valentinesOffer = { package: 'boudoir-night', name: 'Boudoir Night collections', price: null }
