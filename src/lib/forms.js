// Form delivery. Forms POST JSON to a configured endpoint (Formspree, Web3Forms, Basin,
// or your own). If no endpoint is configured, pages show a contact fallback instead of a
// form, so a submission is never accepted without somewhere to send it.
import { env } from './env.js'

const KEY = { guest: 'GUEST', consultation: 'CONSULTATION', website: 'CONSULTATION', audit: 'CONSULTATION', partner: 'PARTNER', priority: 'DATE_NIGHTS' }
// Each form carries a segment so the CRM (e.g. GoHighLevel) keeps audiences separate.
export const SEGMENTS = { guest: 'podcast-guests', consultation: 'business-prospects', website: 'business-prospects', audit: 'business-prospects', partner: 'partners', priority: 'date-nights' }

export function formEndpoint(kind) {
	return env[`VITE_FORM_ENDPOINT_${KEY[kind]}`] || env.VITE_FORM_ENDPOINT || null
}

export async function submitForm(kind, data) {
	const endpoint = formEndpoint(kind)
	if (!endpoint) throw new Error('not-configured')
	const body = { form: kind, segment: SEGMENTS[kind], ...data }
	if (env.VITE_FORM_ACCESS_KEY) body.access_key = env.VITE_FORM_ACCESS_KEY // Web3Forms public access key
	const res = await fetch(endpoint, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify(body),
	})
	if (!res.ok) throw new Error(`status-${res.status}`)
	// Some providers return 200 with { success: false }.
	const json = await res.json().catch(() => ({}))
	if (json && json.success === false) throw new Error('rejected')
	return true
}
