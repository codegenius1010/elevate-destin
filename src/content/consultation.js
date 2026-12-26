// Consultation form choices shared by the page (forms.js) and the server (server/business/consultation.js),
// so the form can't offer something the server rejects.
import { services } from './services.js'

export const HELP_OPTIONS = [
	...services.filter((s) => s.status !== 'hidden').map((s) => ({ value: s.id, label: s.title })),
	{ value: 'not-sure', label: 'Not sure yet' },
]
export const CONTACT_OPTIONS = [
	{ value: 'email', label: 'Email' },
	{ value: 'phone', label: 'Phone call' },
	{ value: 'text', label: 'Text' },
]
// Saved word for word with each consent. If you change it, new consents record the new wording.
export const TEXT_CONSENT = 'Yes, Elevate Destin may text me about this request. Message and data rates may apply. Reply STOP to opt out.'
