// Server-side handling of the business consultation form (api/consultation.js).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/consultation.js'
import { cleanConsultation, consultationNote, createRateLimiter, customFieldValues, deliverConsultation, toLink, webhookPayload } from '../server/business/consultation.js'
import { TEXT_CONSENT } from '../src/content/consultation.js'

const NOW = Date.parse('2026-12-28T18:00:00Z')
const valid = { fullName: 'Sam Rivera', businessName: 'Rivera Roofing', email: 'Sam@Example.com', phone: '(850) 555-0123', website: '@riveraroofing', services: ['ai-automation', 'not-sure'], problem: 'Missed calls', contactMethod: 'text', textConsent: true, page: '/business/', utm: { utm_source: 'instagram', evil: 'x' }, _hp: '', _elapsedMs: 9000 }
const env = { GHL_PRIVATE_TOKEN: 'secret-token', GHL_LOCATION_ID: 'loc', GHL_BUSINESS_WEBHOOK_URL: 'https://services.leadconnectorhq.com/hooks/loc/webhook-trigger/abc', VERCEL_ENV: 'production' }
const leadOf = (extra = {}) => cleanConsultation({ ...valid, ...extra }, { now: NOW }).lead
const FIELD_NAMES = ['Business Services Wanted', 'Business Biggest Problem', 'Business Preferred Contact', 'Business Request Page', 'Business UTM Source', 'Business UTM Medium', 'Business UTM Campaign', 'Business UTM Term', 'Business UTM Content', 'Business Text Consent', 'Business Text Consent Date', 'Business Text Consent Wording']

/** A stand-in for GHL. `fail(path, n)` returns a status to fail with, or throws. */
function fakeGhl({ fields = FIELD_NAMES, fail = () => null } = {}) {
	const calls = []
	const fetch = async (url, init) => {
		const path = url.replace('https://services.leadconnectorhq.com', '')
		calls.push({ path, method: init.method, body: init.body ? JSON.parse(init.body) : null, headers: init.headers })
		const status = fail(path, calls.length)
		if (status) return { ok: false, status, json: async () => ({}) }
		const data = path.includes('customFields') ? { customFields: fields.map((name) => ({ id: `id:${name}`, name })) } : path.endsWith('upsert') ? { contact: { id: 'c1' } } : {}
		return { ok: true, status: 200, json: async () => data }
	}
	return { calls, fetch }
}

test('a valid request is cleaned and normalized', () => {
	const lead = leadOf()
	assert.equal(lead.email, 'sam@example.com')
	assert.equal(lead.phone, '+18505550123')
	assert.deepEqual(lead.services, ['AI and Business Automation', 'Not sure yet'])
	assert.equal(lead.page, 'https://www.elevatedestin.com/business/')
	assert.deepEqual(lead.utm, { utm_source: 'instagram' })
})

test('required fields are enforced, and phone only when a call or text is wanted', () => {
	for (const bad of [{ fullName: '' }, { businessName: ' ' }, { email: 'nope' }, { services: [] }, { services: ['made-up'] }, { services: 'ai-automation' }, { services: ['constructor'] }, { contactMethod: '' }, { phone: '' }, { phone: '123' }, { phone: 'call me' }, { contactMethod: 'phone', phone: '' }]) {
		assert.equal(cleanConsultation({ ...valid, ...bad }, { now: NOW }).status, 422, JSON.stringify(bad))
	}
	assert.ok(leadOf({ contactMethod: 'email', phone: '', website: '', problem: '', textConsent: false }))
	for (const body of [null, 'x', undefined]) assert.equal(cleanConsultation(body).status, 400)
})

test('text needs a ticked box, and consent is never recorded without one', () => {
	for (const textConsent of [false, undefined, 'true', 1]) assert.equal(cleanConsultation({ ...valid, textConsent }, { now: NOW }).status, 422)
	const yes = customFieldValues(leadOf())
	assert.equal(yes['Business Text Consent'], 'Yes')
	assert.equal(yes['Business Text Consent Wording'], TEXT_CONSENT)
	assert.equal(yes['Business Text Consent Date'], '2026-12-28T18:00:00.000Z')
	const no = customFieldValues(leadOf({ contactMethod: 'email' })) // ticked, but text wasn't chosen
	assert.equal(no['Business Text Consent'], 'No')
	assert.notEqual(no['Business Text Consent Wording'], TEXT_CONSENT)
	assert.match(consultationNote(leadOf({ contactMethod: 'email' })), /Texting consent: no/)
})

test('bots are silently dropped', () => {
	assert.ok(cleanConsultation({ ...valid, _hp: 'x' }).spam)
	assert.ok(cleanConsultation({ ...valid, _elapsedMs: 300 }).spam)
})

test('website or Instagram becomes a link only when it is one', () => {
	assert.equal(toLink('@riveraroofing'), 'https://www.instagram.com/riveraroofing/')
	assert.equal(toLink('riveraroofing.com'), 'https://riveraroofing.com')
	assert.equal(toLink('https://riveraroofing.com/a?b=1'), 'https://riveraroofing.com/a?b=1')
	for (const v of ['', 'we do not have one', 'javascript:alert(1)']) assert.equal(toLink(v), '')
})

test('saves the contact first and starts the workflow webhook last', async () => {
	const { calls, fetch } = fakeGhl()
	await deliverConsultation(leadOf(), env, fetch)
	assert.deepEqual(calls.map((c) => c.path), ['/locations/loc/customFields?model=contact', '/contacts/upsert', '/contacts/c1/tags', '/contacts/c1/notes', '/hooks/loc/webhook-trigger/abc'])
	const upsert = calls[1].body
	assert.equal(upsert.companyName, 'Rivera Roofing')
	assert.equal(upsert.customFields.length, FIELD_NAMES.length)
	assert.ok(upsert.customFields.every((f) => f.id && typeof f.fieldValue === 'string'))
	assert.deepEqual(calls[2].body.tags, ['elevate-business', 'consultation-request'])
	const hook = calls.at(-1)
	assert.equal(hook.body.email, 'sam@example.com')
	assert.equal(hook.body.contactId, 'c1')
	assert.equal(hook.body.test, 'No')
	assert.ok(!('Authorization' in hook.headers), 'the token must not go to the webhook')
	assert.ok(Object.entries(hook.body).every(([k, v]) => /^\w+$/.test(k) && typeof v === 'string'), 'GHL needs flat keys and text values')
	assert.equal(calls[1].headers.Authorization, 'Bearer secret-token')
})

test('never replaces tags, changes DND, or erases saved details with blanks', async () => {
	const { calls, fetch } = fakeGhl()
	await deliverConsultation(leadOf({ fullName: 'Sam', contactMethod: 'email', phone: '', website: '' }), env, fetch)
	for (const key of ['tags', 'dnd', 'dndSettings', 'phone', 'website', 'lastName']) assert.ok(!(key in calls[1].body), key)
})

test('previews are marked as tests, and the webhook never claims consent that was not given', async () => {
	const { calls, fetch } = fakeGhl()
	await deliverConsultation(leadOf(), { ...env, VERCEL_ENV: 'preview' }, fetch)
	assert.deepEqual(calls[2].body.tags, ['elevate-business', 'consultation-request', 'test'])
	assert.equal(calls.at(-1).body.test, 'Yes')
	assert.equal(webhookPayload(leadOf(), { contactId: 'c1' }).textConsent, 'Yes')
	assert.equal(webhookPayload(leadOf({ contactMethod: 'email' }), { contactId: 'c1' }).textConsent, 'No')
})

test('retries a slow or failing GHL once, but not a bad token', async () => {
	const flaky = fakeGhl({ fail: (_, n) => (n === 1 ? 500 : null) })
	await deliverConsultation(leadOf(), env, flaky.fetch)
	assert.equal(flaky.calls.length, 6)
	const down = fakeGhl({ fail: () => 503 })
	await assert.rejects(deliverConsultation(leadOf(), env, down.fetch), /ghl-fields-503/)
	assert.equal(down.calls.length, 2)
	const denied = fakeGhl({ fail: () => 401 })
	await assert.rejects(deliverConsultation(leadOf(), env, denied.fetch), /ghl-fields-401/)
	assert.equal(denied.calls.length, 1)
	for (const key of ['GHL_PRIVATE_TOKEN', 'GHL_LOCATION_ID', 'GHL_BUSINESS_WEBHOOK_URL']) await assert.rejects(deliverConsultation(leadOf(), { ...env, [key]: '' }, down.fetch), /not-configured/)
	const hookDown = fakeGhl({ fail: (path) => (path.startsWith('/hooks/') ? 500 : null) })
	await assert.rejects(deliverConsultation(leadOf(), env, hookDown.fetch), /ghl-webhook-500/)
})

test('the workflow is not started when an earlier step fails or consent cannot be saved', async () => {
	const noteFails = fakeGhl({ fail: (path) => (path.endsWith('/notes') ? 500 : null) })
	await assert.rejects(deliverConsultation(leadOf(), env, noteFails.fetch), /ghl-note-500/)
	assert.ok(!noteFails.calls.some((c) => c.path.startsWith('/hooks/')))
	const noConsentField = fakeGhl({ fields: FIELD_NAMES.filter((n) => n !== 'Business Text Consent') })
	await assert.rejects(deliverConsultation(leadOf(), env, noConsentField.fetch), /consent-field-missing/)
	assert.equal(noConsentField.calls.length, 1)
})

test('the API reports failure honestly and logs no personal details or token', async (t) => {
	const logged = []
	t.mock.method(console, 'error', (...a) => logged.push(a.join(' ')))
	const real = globalThis.fetch
	const saved = { ...process.env }
	Object.assign(process.env, env)
	const post = async (body, headers = {}) => {
		const out = {}
		const res = { setHeader() {}, status(s) { out.status = s; return this }, json(j) { out.json = j; return this } }
		await handler({ method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://www.elevatedestin.com', 'x-real-ip': '1.1.1.1', ...headers }, body }, res)
		return out
	}
	try {
		globalThis.fetch = fakeGhl({ fail: () => 401 }).fetch
		assert.deepEqual(await post(valid), { status: 502, json: { success: false, error: 'delivery-failed' } })
		globalThis.fetch = fakeGhl().fetch
		assert.deepEqual(await post(valid), { status: 200, json: { success: true } })
		assert.equal((await post(valid, { origin: 'https://evil.example' })).status, 403)
		assert.equal((await post(valid, { origin: 'null' })).status, 403)
		assert.equal((await post('{bad')).status, 400)
		assert.equal((await post({ ...valid, email: 'nope' })).status, 422)
		for (let i = 0; i < 3; i++) await post(valid)
		assert.equal((await post(valid)).status, 429)
	} finally {
		globalThis.fetch = real
		for (const k of Object.keys(env)) if (k in saved) process.env[k] = saved[k]; else delete process.env[k]
	}
	assert.ok(logged.length)
	assert.ok(!/sam|rivera|555|secret-token|webhook-trigger/i.test(logged.join('\n')), logged.join('\n'))
})

test('the rate limit resets after its window', () => {
	const allow = createRateLimiter({ max: 2, windowMs: 1000 })
	assert.deepEqual([allow('a', 0), allow('a', 1), allow('a', 2), allow('b', 2), allow('a', 1500)], [true, true, false, true, true])
})
