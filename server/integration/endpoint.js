// POST /api/integration/events: receives signed events from Elevate OS.
//   INTEGRATION_MODE unset or "disabled"  → always answers 503 (the default)
//   INTEGRATION_MODE=mock                 → checks everything but saves nothing; never allowed in production
// There's no "live" mode yet: a Vercel function can't keep files, and an event must never be acknowledged as
// saved when it wasn't. Until a durable store is chosen, import event files with scripts/os-content.mjs.
import { applyEvent, createMemoryStore } from './store.js'
import { verify } from './signature.js'

const MAX_BYTES = 300_000
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

export function createEndpoint({ env = process.env, store = createMemoryStore(), now = () => Date.now() } = {}) {
	return async function handle(request) {
		if (env.INTEGRATION_MODE !== 'mock' || env.VERCEL_ENV === 'production') return json(503, { error: 'integration-disabled' })
		if (Number(request.headers.get('content-length') || 0) > MAX_BYTES) return json(413, { error: 'too-large' })
		const raw = await request.text()
		if (Buffer.byteLength(raw) > MAX_BYTES) return json(413, { error: 'too-large' })
		if (!verify({ secrets: env.ELEVATE_OS_INBOUND_SIGNING_SECRET, raw, timestamp: request.headers.get('x-elevate-timestamp'), signature: request.headers.get('x-elevate-signature'), now: now() })) return json(401, { error: 'bad-signature' })
		let event
		try { event = JSON.parse(raw) } catch { return json(400, { error: 'invalid-json' }) }
		const assetHosts = String(env.CONTENT_ASSET_HOST_ALLOWLIST ?? '').split(',').map((s) => s.trim()).filter(Boolean)
		const result = applyEvent(store, event, { assetHosts, now: now() })
		if (result.status === 'rejected') return json(result.reason === 'invalid' ? 422 : 409, { error: result.reason, details: result.errors })
		return json(200, { status: result.status, mode: 'mock', persisted: false })
	}
}
