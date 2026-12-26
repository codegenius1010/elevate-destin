// Website request, growth audit and podcast guest forms: each keeps its own purpose in GoHighLevel.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import guestHandler from '../api/podcast-guest.js'
import { cleanConsultation, consultationNote, deliverConsultation, webhookPayload } from '../server/business/consultation.js'
import { cleanGuest, deliverGuest, guestNote } from '../server/podcast/guest.js'
import { forms } from '../src/content/forms.js'
import { SEGMENTS } from '../src/lib/forms.js'

const common = { fullName: 'Sam Rivera', businessName: 'Rivera Roofing', email: 'sam@example.com', phone: '', website: '', page: '/business/websites/', utm: {}, _hp: '', _elapsedMs: 9000 }
const website = { ...common, form: 'website', plan: 'website-growth', contactMethod: 'email' }
const audit = { ...common, form: 'audit', contactMethod: 'email', problem: 'More calls' }
const guest = { ...common, form: 'guest', category: 'real-estate-home', location: 'Destin', story: 'Started with one truck.', consent: true }
const env = { GHL_PRIVATE_TOKEN: 'secret-token', GHL_LOCATION_ID: 'loc', GHL_BUSINESS_WEBHOOK_URL: 'https://hooks.example/business', GHL_PODCAST_WEBHOOK_URL: 'https://hooks.example/podcast', VERCEL_ENV: 'production' }

function fakeGhl(fail = () => null) {
	const calls = []
	return { calls, fetch: async (url, init) => {
		calls.push({ url, headers: init.headers, body: init.body ? JSON.parse(init.body) : null })
		const status = fail(url)
		if (status) return { ok: false, status }
		return { ok: true, status: 200, json: async () => (url.includes('customFields') ? { customFields: [{ id: 'f', name: 'Business Text Consent' }] } : { contact: { id: 'c1' } }) }
	} }
}

test('website and audit requests are told apart from consultations', async (t) => {
	t.mock.method(console, 'error', () => {})
	for (const [body, formType, tag] of [[website, 'website-request', 'website-request'], [audit, 'growth-audit', 'growth-audit-request']]) {
		const { ok, lead } = cleanConsultation(body)
		assert.ok(ok)
		assert.equal(webhookPayload(lead, { contactId: 'c' }).formType, formType)
		const { calls, fetch } = fakeGhl()
		await deliverConsultation(lead, env, fetch)
		assert.deepEqual(calls.find((c) => c.url.endsWith('/tags')).body.tags, ['elevate-business', tag])
		assert.equal(calls.at(-1).url, env.GHL_BUSINESS_WEBHOOK_URL)
	}
	assert.equal(cleanConsultation(website).lead.plan, 'website-growth')
	assert.match(consultationNote(cleanConsultation(website).lead), /Website plan: Website Growth/)
	for (const bad of [{ plan: '' }, { plan: 'gold' }, { plan: 'constructor' }, { form: 'guest' }, { form: 'toString' }]) assert.equal(cleanConsultation({ ...website, ...bad }).status, 422, JSON.stringify(bad))
})

test('a referral code is kept only when it is a plain code, and grants nothing', () => {
	assert.equal(cleanConsultation({ ...audit, ref: 'guest_ab12' }).lead.ref, 'guest_ab12')
	for (const ref of ['sam@example.com', '<script>', 'ab', { a: 1 }]) assert.equal(cleanConsultation({ ...audit, ref }).lead.ref, '')
	assert.equal(cleanConsultation({ ...audit, ref: 'guest_ab12' }).lead.textConsent, false)
})

test('a retry keeps the same event ID', () => {
	const id = '3f2b8c1e-1111-4222-8333-444455556666'
	assert.equal(cleanConsultation({ ...audit, submissionId: id }).lead.eventId, id)
	assert.match(cleanConsultation({ ...audit, submissionId: 'x' }).lead.eventId, /^[0-9a-f-]{36}$/)
})

test('a guest application stays editorial: no business tag, workflow, plan or marketing consent', async () => {
	const { lead } = cleanGuest(guest)
	const { calls, fetch } = fakeGhl()
	await deliverGuest(lead, env, fetch)
	assert.deepEqual(calls.find((c) => c.url.endsWith('/tags')).body.tags, ['podcast-guest', 'podcast-application'])
	assert.equal(calls.at(-1).url, env.GHL_PODCAST_WEBHOOK_URL)
	assert.ok(!calls.some((c) => c.url === env.GHL_BUSINESS_WEBHOOK_URL))
	assert.ok(!('Authorization' in calls.at(-1).headers))
	assert.ok(!/elevate-business|opportunit/i.test(JSON.stringify(calls)))
	assert.match(guestNote(lead), /No marketing or texting consent/)
	for (const key of ['tags', 'dnd', 'phone', 'website']) assert.ok(!(key in calls[0].body), key)
	for (const bad of [{ consent: false }, { story: '' }, { category: 'nope' }, { location: '' }, { phone: '12' }, { email: 'x' }]) assert.equal(cleanGuest({ ...guest, ...bad }).status, 422, JSON.stringify(bad))
	assert.ok(cleanGuest({ ...guest, _hp: 'x' }).spam)
	await assert.rejects(deliverGuest(lead, { ...env, GHL_PODCAST_WEBHOOK_URL: '' }, fetch), /not-configured/)
	await assert.rejects(deliverGuest(lead, env, fakeGhl((u) => (u.includes('hooks') ? 500 : null)).fetch), /ghl-webhook-500/)
})

test('a repeat of a finished submission is not delivered twice', async () => {
	const real = globalThis.fetch
	const saved = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]))
	Object.assign(process.env, env)
	const { calls, fetch } = fakeGhl()
	globalThis.fetch = fetch
	const post = async (body) => { const out = {}; await guestHandler({ method: 'POST', headers: { 'content-type': 'application/json' }, body }, { setHeader() {}, status(s) { out.status = s; return this }, json(j) { out.json = j; return this } }); return out }
	try {
		const body = { ...guest, submissionId: '3f2b8c1e-1111-4222-8333-444455556666' }
		assert.equal((await post(body)).status, 200)
		const sent = calls.length
		assert.equal((await post(body)).status, 200)
		assert.equal(calls.length, sent)
	} finally {
		globalThis.fetch = real
		for (const [k, v] of Object.entries(saved)) if (v === undefined) delete process.env[k]; else process.env[k] = v
	}
})

test('every form field the page sends is one the server understands', () => {
	const fill = (f) => ({ email: 'a@b.co', tel: '8505550123', checkbox: true, checkboxes: f.options?.slice(0, 1).map((o) => o.value), radio: f.options?.[0].value, select: f.options?.[0].value })[f.type] ?? 'text'
	for (const [kind, clean] of [['consultation', cleanConsultation], ['website', cleanConsultation], ['audit', cleanConsultation], ['guest', cleanGuest]]) {
		const body = Object.fromEntries(forms[kind].fields.map((f) => [f.name, fill(f)]))
		const r = clean({ ...body, form: kind, _elapsedMs: 9000 })
		assert.ok(r.ok, `${kind}: ${r.error}`)
	}
	assert.notEqual(SEGMENTS.guest, SEGMENTS.audit)
	for (const f of Object.values(forms).flatMap((x) => x.fields)) assert.ok(!('checked' in f || 'default' in f), `${f.name} must not start ticked`)
})
