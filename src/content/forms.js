// Inquiry form definitions. Labels, options, and order can be edited freely.
// Field types: text, email, tel, url, textarea, select, radio, checkbox, checkboxes.
// `showIf` / `requiredIf`: { field, in: [values] } shows or requires a field based on another answer.
import { spotlightCategories } from './businesses.js'
import { CONTACT_OPTIONS, HELP_OPTIONS, TEXT_CONSENT } from './consultation.js'
import { packages } from './date-nights.js'
import { EVENTS } from '../lib/analytics.js'

const consent = (purpose) => ({
	name: 'consent',
	type: 'checkbox',
	required: true,
	label: `I agree that Elevate Destin may use these details to contact me about ${purpose}. We never sell your information (see our Privacy page).`,
})

export const forms = {
	guest: {
		kind: 'guest',
		startEvent: EVENTS.GUEST_START,
		submitEvent: EVENTS.GUEST_SUBMIT,
		submitLabel: 'Send my application',
		successTitle: 'Thanks, we got your application.',
		successText: "We read every application personally. If it's a fit for an upcoming episode or spotlight, we'll reach out by email or Instagram.",
		fallbackTitle: 'Apply by message',
		fallbackInclude: ['Your name and business name', 'Your business category and location', 'Your website and Instagram', 'A short description of your business', 'Why you would like to be featured'],
		fields: [
			{ name: 'fullName', label: 'Full name', type: 'text', required: true, autoComplete: 'name', maxLength: 120, errorLabel: 'your full name' },
			{ name: 'businessName', label: 'Business name', type: 'text', required: true, autoComplete: 'organization', maxLength: 120, errorLabel: 'your business name' },
			{ name: 'category', label: 'Business category', type: 'select', required: true, errorLabel: 'a business category', options: [...spotlightCategories.map((c) => ({ value: c.id, label: c.label })), { value: 'other', label: 'Other' }] },
			{ name: 'location', label: 'Location', type: 'text', required: true, hint: 'City or area, e.g. Destin, Santa Rosa Beach, 30A', autoComplete: 'address-level2', maxLength: 120, errorLabel: 'your location' },
			{ name: 'website', label: 'Business website', type: 'url', autoComplete: 'url', maxLength: 200 },
			{ name: 'instagram', label: 'Instagram profile', type: 'text', hint: '@handle or profile link', maxLength: 200 },
			{ name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', maxLength: 200, errorLabel: 'your email address' },
			{ name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', maxLength: 30 },
			{ name: 'description', label: 'Tell us about your business', type: 'textarea', required: true, maxLength: 1500, hint: 'What you do, who you serve, and how you got started.', errorLabel: 'a short description of your business' },
			{ name: 'why', label: 'Why would you like to be featured?', type: 'textarea', required: true, maxLength: 1500, errorLabel: 'why you would like to be featured' },
			consent('my application'),
		],
	},

	consultation: {
		kind: 'consultation',
		startEvent: EVENTS.CONSULT_START,
		submitEvent: EVENTS.CONSULT_SUBMIT,
		submitLabel: 'Request my free consultation',
		successTitle: 'Thanks, {name}.',
		successText: 'We got your request and will follow up to set up a conversation.',
		instagramLink: true,
		fallbackTitle: 'Request a consultation by message',
		fallbackInclude: ['Your name and business name', 'What you would like help with', 'The best way to reach you'],
		fields: [
			{ name: 'fullName', label: 'Your name', type: 'text', required: true, autoComplete: 'name', maxLength: 120, errorLabel: 'your name' },
			{ name: 'businessName', label: 'Business name', type: 'text', required: true, autoComplete: 'organization', maxLength: 120, errorLabel: 'your business name' },
			{ name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', maxLength: 200, errorLabel: 'your email address' },
			{ name: 'phone', label: 'Phone', type: 'tel', usOnly: true, requiredIf: { field: 'contactMethod', in: ['phone', 'text'] }, autoComplete: 'tel', maxLength: 30, errorLabel: 'a phone number so we can call or text you' },
			{ name: 'website', label: 'Website or Instagram', type: 'text', wide: true, maxLength: 200 },
			{ name: 'services', label: 'What would you like help with?', type: 'checkboxes', required: true, hint: 'Choose any that apply.', options: HELP_OPTIONS, errorLabel: 'at least one thing you would like help with' },
			{ name: 'problem', label: "What's the biggest thing costing you time or money right now?", type: 'textarea', maxLength: 2000 },
			{ name: 'contactMethod', label: 'Best way to reach you', type: 'radio', required: true, options: CONTACT_OPTIONS, errorLabel: 'the best way to reach you' },
			{ name: 'textConsent', label: TEXT_CONSENT, type: 'checkbox', required: true, showIf: { field: 'contactMethod', in: ['text'] }, errorText: 'Please check this box so we can text you, or choose email or phone call.' },
		],
	},

	partner: {
		kind: 'partner',
		startEvent: EVENTS.PARTNER_START,
		submitEvent: EVENTS.PARTNER_SUBMIT,
		submitLabel: 'Send inquiry',
		successTitle: 'Thanks for reaching out.',
		successText: "We'll review your inquiry and get back to you to talk about what working together could look like.",
		fallbackTitle: 'Reach out by message',
		fallbackInclude: ['Your name and organization', 'The kind of partnership you have in mind', 'The best way to reach you'],
		prefill: { type: 'inquiryType' },
		fields: [
			{ name: 'inquiryType', label: 'I am reaching out as a…', type: 'select', required: true, errorLabel: 'the type of inquiry', options: [
				{ value: 'event-sponsor', label: 'Event sponsor' },
				{ value: 'podcast-sponsor', label: 'Podcast sponsor' },
				{ value: 'local-business', label: 'Local business' },
				{ value: 'venue', label: 'Venue partner' },
				{ value: 'photographer', label: 'Photographer' },
				{ value: 'creator', label: 'Content creator' },
				{ value: 'community-org', label: 'Community organization' },
				{ value: 'other', label: 'Something else' },
			] },
			{ name: 'fullName', label: 'Full name', type: 'text', required: true, autoComplete: 'name', maxLength: 120, errorLabel: 'your full name' },
			{ name: 'organization', label: 'Organization or business', type: 'text', required: true, autoComplete: 'organization', maxLength: 120, errorLabel: 'your organization' },
			{ name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', maxLength: 200, errorLabel: 'your email address' },
			{ name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', maxLength: 30 },
			{ name: 'link', label: 'Website or Instagram', type: 'text', maxLength: 200 },
			{ name: 'message', label: 'What do you have in mind?', type: 'textarea', required: true, maxLength: 2000, errorLabel: 'a short message' },
			consent('this inquiry'),
		],
	},

	// Elevate Date Nights priority list: nonbinding, no payment. Kept in its own CRM segment.
	priority: {
		kind: 'priority',
		startEvent: EVENTS.DN_PRIORITY_START,
		submitEvent: EVENTS.DN_PRIORITY_SIGNUP,
		submitLabel: 'Join the Priority List',
		successTitle: "You're on the list.",
		successText: "We'll be in touch personally as soon as reservations open. Joining the list is not a reservation and there's nothing to pay.",
		fallbackTitle: 'Join the priority list by message',
		fallbackInclude: ['Your name and email', 'Which experience interests you', 'Your preferred date and the occasion, if you have them'],
		prefill: { package: 'interest' },
		// Sent with the start/submit analytics events. Package and occasion only: never names, emails, or phone numbers.
		trackParams: { interest: 'package', occasion: 'occasion' },
		fields: [
			{ name: 'fullName', label: 'Your name', type: 'text', required: true, autoComplete: 'name', maxLength: 120, errorLabel: 'your name' },
			{ name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', maxLength: 200, errorLabel: 'your email address' },
			{ name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', maxLength: 30 },
			{ name: 'interest', label: 'Which experience interests you?', type: 'select', required: true, errorLabel: 'an experience', options: [
				...packages.filter((p) => p.status !== 'draft').map((p) => ({ value: p.id, label: p.name, aliases: [p.slug] })),
				{ value: 'gift-card', label: 'A gift card' },
				{ value: 'not-sure', label: 'Not sure yet' },
			] },
			{ name: 'preferredDate', label: 'Preferred date', type: 'date', future: true, hint: 'Reservations are not open yet. This just helps us plan our first dates.' },
			{ name: 'occasion', label: 'Occasion', type: 'select', options: [
				{ value: 'anniversary', label: 'Anniversary' },
				{ value: 'birthday', label: 'Birthday' },
				{ value: 'vacation', label: 'Vacation night' },
				{ value: 'locals', label: 'Locals’ night out' },
				{ value: 'valentines', label: 'Valentine’s Day' },
				{ value: 'proposal', label: 'Proposal' },
				{ value: 'just-because', label: 'Just because' },
				{ value: 'other', label: 'Something else' },
			] },
			{ name: 'over21', type: 'checkbox', required: true, label: 'I confirm that I am 21 or older.' },
			{ name: 'consent', type: 'checkbox', required: true, label: 'Contact me about Elevate Date Nights availability. Joining is free, nonbinding, and not a reservation. See our Privacy page.' },
			{ name: 'marketingOptIn', type: 'checkbox', label: 'Also send me occasional Date Night offers and news by email. Optional; unsubscribe anytime.' },
		],
	},
}
