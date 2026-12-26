// Server-side handling of the Date Nights priority list (api/priority-list.js).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanSubmission, deliverLead, leadTags, leadNote } from '../server/date-nights/priority-list.js'

const NOW = Date.parse('2026-12-22T18:00:00Z')
const valid = { fullName: 'Sam Rivera', email: 'Sam@Example.com', phone: '(850) 555-0123', interest: 'signature-evening', preferredDate: '2027-02-13', occasion: 'anniversary', over21: true, consent: true, marketingOptIn: false, page: '/date-nights/book/', utm: { utm_source: 'instagram', utm_campaign: 'Valentines 2027' }, _hp: '', _elapsedMs: 9000 }

test('a valid sign-up is cleaned and normalized', () => {
	const r = cleanSubmission(valid, { now: NOW })
	assert.ok(r.ok)
	assert.equal(r.lead.email, 'sam@example.com')
	assert.equal(r.lead.phone, '+18505550123')
	assert.equal(r.lead.firstName, 'Sam')
	assert.equal(r.lead.marketingOptIn, false)
	assert.deepEqual(r.lead.utm, { utm_source: 'instagram', utm_campaign: 'Valentines 2027' })
})

test('bots are silently dropped (honeypot or too-fast fill)', () => {
	assert.equal(cleanSubmission({ ...valid, _hp: 'x' }, { now: NOW }).spam, true)
	assert.equal(cleanSubmission({ ...valid, _elapsedMs: 300 }, { now: NOW }).spam, true)
})

test('required fields, consent and age are enforced; marketing opt-in is never required', () => {
	for (const bad of [{ email: 'nope' }, { fullName: '' }, { interest: 'hot-tub' }, { over21: false }, { consent: false }, { phone: '123' }, { preferredDate: '2026-12-01' }, { occasion: 'wedding' }]) {
		const r = cleanSubmission({ ...valid, ...bad }, { now: NOW })
		assert.equal(r.ok, false, JSON.stringify(bad))
		assert.equal(r.status, 422)
	}
	assert.ok(cleanSubmission({ ...valid, phone: '', preferredDate: '', occasion: '', marketingOptIn: undefined }, { now: NOW }).ok)
})

test('tags keep the segment separate and record marketing opt-in only when checked', () => {
	const lead = cleanSubmission(valid, { now: NOW }).lead
	assert.deepEqual(leadTags(lead), ['date-nights-priority', 'dn-package-signature-evening', 'dn-occasion-anniversary', 'utm-valentines-2027'])
	assert.ok(leadTags({ ...lead, marketingOptIn: true }).includes('dn-marketing-opt-in'))
	assert.match(leadNote(lead), /not a reservation/)
})

test('delivers to the GHL API when a token is set, else the webhook, else refuses', async () => {
	const lead = cleanSubmission(valid, { now: NOW }).lead
	const calls = []
	const fake = async (url, init) => { calls.push([url, JSON.parse(init.body), init.headers]); return { ok: true, status: 200, json: async () => ({ contact: { id: 'c1' } }) } }
	assert.equal(await deliverLead(lead, { GHL_API_TOKEN: 't', GHL_LOCATION_ID: 'loc' }, fake), 'api')
	assert.match(calls[0][0], /\/contacts\/upsert$/)
	assert.equal(calls[0][1].locationId, 'loc')
	assert.equal(calls[0][2].Authorization, 'Bearer t')
	assert.ok(!('tags' in calls[0][1]), 'upsert tags would replace the contact\'s existing tags')
	assert.match(calls[1][0], /\/contacts\/c1\/tags$/)
	assert.deepEqual(calls[1][1].tags, leadTags(lead))
	assert.match(calls[2][0], /\/contacts\/c1\/notes$/)
	const tagsFail = async (url, init) => (url.endsWith('/tags') ? { ok: false, status: 500 } : fake(url, init))
	await assert.rejects(deliverLead(lead, { GHL_API_TOKEN: 't', GHL_LOCATION_ID: 'loc' }, tagsFail), /ghl-tags-500/)
	calls.length = 0
	assert.equal(await deliverLead(lead, { GHL_WEBHOOK_URL: 'https://hooks.example/x' }, fake), 'webhook')
	assert.equal(calls[0][1].email, 'sam@example.com')
	await assert.rejects(deliverLead(lead, {}, fake), /not-configured/)
	await assert.rejects(deliverLead(lead, { GHL_WEBHOOK_URL: 'https://h' }, async () => ({ ok: false, status: 500 })), /ghl-webhook-500/)
})
