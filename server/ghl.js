// Shared GoHighLevel (GHL) API client for the form functions. Server-only.
// API reference: https://github.com/GoHighLevel/highlevel-api-docs
export const GHL_API = 'https://services.leadconnectorhq.com'
const TIMEOUT_MS = 6000

/**
 * Returns { call, webhook, tagAndNote }. Errors contain only the step and status, never the visitor's details.
 * Timeouts, network errors, 429 and 5xx are retried once; other errors won't fix themselves.
 */
export function createGhl(token, fetchImpl = fetch) {
	const apiHeaders = { Authorization: `Bearer ${token}`, Version: '2021-07-28', 'Content-Type': 'application/json', Accept: 'application/json' }
	const request = async (step, method, url, headers, body) => {
		for (let attempt = 1; ; attempt++) {
			let reason
			let retry = true
			try {
				const res = await fetchImpl(url, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(TIMEOUT_MS) })
				if (res.ok) return await res.json().catch(() => ({}))
				reason = res.status
				retry = res.status === 429 || res.status >= 500
			} catch (e) {
				reason = e.name === 'TimeoutError' ? 'timeout' : 'network'
			}
			if (!retry || attempt === 2) throw new Error(`ghl-${step}-${reason}`)
		}
	}
	const call = (step, method, path, body) => request(step, method, `${GHL_API}${path}`, apiHeaders, body)
	return {
		call,
		/** Creates or updates a contact and returns its ID. Never pass `tags` (they'd replace existing ones) or DND. */
		async upsert(contact) {
			const id = (await call('upsert', 'POST', '/contacts/upsert', contact))?.contact?.id
			if (!id) throw new Error('ghl-upsert-no-contact')
			return id
		},
		async tagAndNote(id, tags, note) {
			const contact = `/contacts/${encodeURIComponent(id)}`
			await call('tags', 'POST', `${contact}/tags`, { tags })
			await call('note', 'POST', `${contact}/notes`, { body: note })
		},
		/** Starts a workflow. The API token is never sent here. */
		webhook: (url, payload) => request('webhook', 'POST', url, { 'Content-Type': 'application/json' }, payload),
	}
}
