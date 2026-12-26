// The Elevate OS contract (docs/integrations/elevate-os-contract.md), tested with made-up fixtures only.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { validateEvent } from '../server/integration/contract.js'
import { createEndpoint } from '../server/integration/endpoint.js'
import { publicCatalog } from '../server/integration/public-catalog.js'
import { sign, verify } from '../server/integration/signature.js'
import { applyEvent, createFileStore, createMemoryStore } from '../server/integration/store.js'
import { publicationState, siteEntries } from '../server/integration/to-site.js'
import { filterList, facet } from '../src/lib/list-filter.js'

const fx = (name) => JSON.parse(readFileSync(`tests/fixtures/os/${name}.json`, 'utf8'))
const opts = { assetHosts: ['assets.example.com'], now: Date.parse('2026-12-27T00:00:00Z') }
const change = (event, fn) => { const e = structuredClone(event); fn(e); return e }
const later = (event, id, revision, fn = () => {}) => change(event, (e) => { e.event_id = `evt_fixture_${id}`; (e.content ?? e.publication).revision = revision; fn(e) })

test('inbound fixtures are valid; outbound events are not accepted as inbound', () => {
	for (const f of readdirSync('tests/fixtures/os')) {
		const errors = validateEvent(fx(f.replace('.json', '')), opts)
		if (f.startsWith('out-')) assert.ok(errors.length, f)
		else assert.deepEqual(errors, [], f)
	}
})

test('private, unsafe or malformed content is rejected', () => {
	const draft = fx('profile-draft')
	const cases = {
		'private field': (e) => { e.content.public_fields.lead_score = 88 },
		'private top-level field': (e) => { e.internal_notes = 'x' },
		'consent data': (e) => { e.content.consent = true },
		'HTML': (e) => { e.content.public_fields.summary = `<img src=x onerror=alert(1)> ${'a'.repeat(50)}` },
		'javascript link': (e) => { e.content.public_fields.website = 'javascript:alert(1)' },
		'http link': (e) => { e.content.public_fields.website = 'http://example.com' },
		'link with a login': (e) => { e.content.public_fields.website = 'https://a:b@example.com' },
		'local address': (e) => { e.content.public_fields.website = 'https://127.0.0.1/' },
		'asset host': (e) => { e.content.assets[0].url = 'https://evil.example/a.webp' },
		'look-alike asset host': (e) => { e.content.assets[0].url = 'https://assets.example.com.evil.example/a.webp' },
		'missing asset rights': (e) => { delete e.content.assets[0].rights_ref },
		'approved without a reference': (e) => { e.content.rights_ref = null },
		'published state': (e) => { e.content.publication_state = 'published' },
		'bad slug': (e) => { e.content.slug = '../admin' },
		'bad ID': (e) => { e.content.content_id = '../../etc/passwd' },
		'unknown version': (e) => { e.schema_version = '2' },
		'inherited type name': (e) => { e.content.type = 'constructor' },
		'future event': (e) => { e.occurred_at = '2027-06-01T00:00:00Z' },
	}
	for (const [name, fn] of Object.entries(cases)) assert.ok(validateEvent(change(draft, fn), opts).length, name)
	assert.ok(validateEvent(null).length && validateEvent([]).length)
	assert.ok(!validateEvent(change(draft, (e) => { e.content.public_fields.email = 'secret-value' }), opts).join().includes('secret-value'), 'errors must not repeat rejected values')
})

for (const kind of ['memory', 'file']) {
	test(`draft to published to removed (${kind} store)`, () => {
		const dir = kind === 'file' ? mkdtempSync(join(tmpdir(), 'os-')) : null
		const store = dir ? createFileStore(dir) : createMemoryStore()
		const apply = (e) => { const r = applyEvent(store, e, opts); return r.reason ?? r.status }
		const [draft, publish, unpublish] = ['profile-draft', 'profile-publish', 'profile-unpublish'].map(fx)
		const live = () => siteEntries(store.listContent()).businesses

		assert.equal(apply(publish), 'unknown-content')
		assert.equal(apply(draft), 'applied')
		assert.equal(apply(draft), 'duplicate')
		assert.equal(apply(change(draft, (e) => { e.content.title = 'Changed' })), 'event-id-reused')
		assert.equal(live().length, 0, 'a draft alone never publishes')
		assert.equal(apply(publish), 'applied')
		assert.equal(live()[0].name, 'Example Business (test only)')

		// A new draft doesn't change the live page, and only the exact latest revision can be published.
		assert.equal(apply(later(draft, '010', 2, (e) => { e.content.title = 'Second draft'; e.content.rights_status = 'pending_review'; e.content.rights_ref = null })), 'applied')
		assert.equal(live()[0].name, 'Example Business (test only)')
		assert.equal(apply(later(publish, '011', 1)), 'revision-mismatch')
		assert.equal(apply(later(publish, '012', 2)), 'rights-not-approved')
		assert.equal(apply(later(draft, '013', 1, (e) => { e.content.title = 'Old' })), 'stale-revision')
		assert.equal(apply(later(draft, '014', 3, (e) => { e.content.slug = 'moved' })), 'published-slug-changed')
		assert.equal(apply(change(draft, (e) => { e.event_id = 'evt_fixture_015'; e.content.content_id = 'profile_fixture_002' })), 'slug-taken')

		// Removal works on any revision, and nothing already seen can come back.
		assert.equal(apply(unpublish), 'applied')
		assert.equal(live().length, 0)
		assert.equal(apply(later(publish, '016', 2)), 'revision-removed')
		const state = publicationState(store.listContent(), { siteUrl: 'https://x.test', generatedAt: 'now' })
		assert.deepEqual(state.items, [{ content_id: 'profile_fixture_001', type: 'business_profile', state: 'unpublished', revision: 2, canonical_url: null }])
		assert.equal(apply(later(draft, '017', 3)), 'applied')
		assert.equal(apply(later(publish, '018', 3)), 'applied')
		assert.equal(live().length, 1)
		if (dir) rmSync(dir, { recursive: true, force: true })
	})
}

test('prices appear only from an approved, current catalog', () => {
	const draft = JSON.parse(readFileSync('content-store/catalog.json', 'utf8'))
	if (draft.status === 'draft') {
		assert.equal(publicCatalog(draft), null)
		assert.equal(publicCatalog(draft, { showDraft: true, production: true }), null)
		assert.equal(publicCatalog(draft, { showDraft: true }).draft, true)
	}
	const store = createMemoryStore({ catalog: { catalog_version: 1, status: 'draft', plans: [] } })
	const event = fx('catalog-approved')
	assert.equal(applyEvent(store, event, opts).status, 'applied')
	assert.equal(publicCatalog(store.getCatalog(), { now: opts.now }).prices['website-growth'].monthly, 22)
	assert.equal(publicCatalog(store.getCatalog(), { now: Date.parse('2026-12-01') }), null, 'not effective yet')
	assert.equal(applyEvent(store, change(event, (e) => { e.event_id = 'evt_fixture_020' }), opts).reason, 'stale-catalog')
	assert.ok(validateEvent(change(event, (e) => { e.catalog.plans.push(e.catalog.plans[0]) }), opts).length)
	assert.ok(validateEvent(change(event, (e) => { e.catalog.plans[0].margin = 40 }), opts).length)
	const hidden = change(event, (e) => { e.catalog.plans[1].public = false }).catalog
	assert.ok(!('website-growth' in publicCatalog({ ...hidden, status: 'approved' }, { now: opts.now }).prices))
})

test('signatures: wrong, old, changed or missing ones fail, and secrets can be rotated', () => {
	const [oldKey, newKey] = ['a'.repeat(32), 'b'.repeat(32)]
	const now = 1_800_000_000_000
	const check = (h, extra = {}) => verify({ secrets: `${oldKey},${newKey}`, raw: '{}', timestamp: h['x-elevate-timestamp'], signature: h['x-elevate-signature'], now, ...extra })
	const good = sign(newKey, '{}', now / 1000)
	assert.ok(check(good) && check(sign(oldKey, '{}', now / 1000)))
	assert.ok(!check(sign('c'.repeat(32), '{}', now / 1000)))
	assert.ok(!check(sign(newKey, '{}', now / 1000 - 301)))
	assert.ok(!check(good, { raw: '{ }' }) && !check({}) && !check(good, { secrets: '' }))
	assert.ok(!verify({ secrets: 'short', raw: '{}', ...{ timestamp: good['x-elevate-timestamp'], signature: sign('short', '{}', now / 1000)['x-elevate-signature'] }, now }))
})

test('the endpoint is off by default and in production, and never claims to have saved in mock mode', async () => {
	const secret = 's'.repeat(40)
	const env = { INTEGRATION_MODE: 'mock', VERCEL_ENV: 'preview', ELEVATE_OS_INBOUND_SIGNING_SECRET: secret, CONTENT_ASSET_HOST_ALLOWLIST: 'assets.example.com' }
	const send = async (handle, body, headers) => { const raw = typeof body === 'string' ? body : JSON.stringify(body); const r = await handle(new Request('https://x.test/api/integration/events', { method: 'POST', body: raw, headers: headers ?? sign(secret, raw) })); return [r.status, await r.json()] }
	for (const e of [{}, { ...env, VERCEL_ENV: 'production' }, { ...env, INTEGRATION_MODE: 'live' }]) assert.equal((await send(createEndpoint({ env: e }), fx('profile-draft')))[0], 503)
	const handle = createEndpoint({ env })
	assert.deepEqual(await send(handle, fx('profile-draft')), [200, { status: 'applied', mode: 'mock', persisted: false }])
	assert.equal((await send(handle, fx('profile-draft')))[1].status, 'duplicate')
	assert.equal((await send(handle, fx('profile-draft'), {}))[0], 401)
	assert.equal((await send(handle, '{bad'))[0], 400)
	assert.equal((await send(handle, { ...fx('profile-draft'), extra: 1 }))[0], 422)
	assert.equal((await send(handle, fx('episode-publish')))[0], 409)
	assert.equal((await send(handle, 'x'.repeat(300_001)))[0], 413)
})

test('directory search and filters', () => {
	const items = [{ text: 'Café Azul Destin tacos', category: 'food', city: 'Destin' }, { text: 'Bay Roofing Niceville', category: 'home', city: 'Niceville' }]
	assert.equal(filterList(items, { search: 'cafe tacos' }).length, 1)
	assert.equal(filterList(items, { search: 'cafe roofing' }).length, 0)
	assert.equal(filterList(items, { category: 'home', city: 'Destin' }).length, 0)
	assert.equal(filterList(items).length, 2)
	assert.deepEqual(facet(items, 'city').map((c) => [c.value, c.count]), [['Destin', 1], ['Niceville', 1]])
})

// ── Fixture content through the real page templates ──
let vite
let app
before(async () => {
	vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
	app = await vite.ssrLoadModule('/src/entry-server.jsx')
})
after(() => vite?.close())

test('an imported profile and episode pass site validation and render, linked to each other', () => {
	const store = createMemoryStore()
	for (const f of ['profile-draft', 'profile-publish', 'episode-draft', 'episode-publish']) assert.equal(applyEvent(store, fx(f), opts).status, 'applied')
	const { businesses, episodes } = siteEntries(store.listContent())
	const content = { ...app.siteContent, businesses, episodes, podcast: { ...app.siteContent.podcast, status: 'live' } }
	assert.deepEqual(app.validateContent(content).errors, [])
	const now = Date.parse('2026-12-27')
	const get = (path) => { const r = app.render(path, { now, content }); assert.equal(r.status, 200, path); return r }
	const profile = get('/local-spotlight/fixture-business/')
	assert.match(profile.html, /What they offer/)
	assert.match(profile.html, /href="\/podcast\/fixture-episode\/"/)
	assert.match(profile.html, /Details checked/)
	assert.match(profile.head, /"@type":"LocalBusiness"/)
	assert.match(get('/podcast/fixture-episode/').html, /href="\/local-spotlight\/fixture-business\/"/)
	const directory = get('/local-spotlight/')
	assert.match(directory.html, /Example Business/)
	assert.ok(!/noindex/.test(directory.head))
	assert.match(get('/podcast/').html, /Example Episode/)
	assert.ok(app.listRoutes(content, now).some((r) => r.path === '/local-spotlight/fixture-business/' && r.sitemap))
})

test('a big directory gets search and "Show more", and paid listings stay separate', () => {
	const [base] = siteEntries([{ type: 'business_profile', published: fx('profile-draft').content }]).businesses
	const businesses = Array.from({ length: 40 }, (_, i) => ({ ...base, slug: `b-${i}`, name: `Business ${String(i).padStart(2, '0')}`, city: i % 2 ? 'Destin' : 'Niceville', sponsored: i === 39 }))
	const { html } = app.render('/local-spotlight/', { content: { ...app.siteContent, businesses } })
	assert.match(html, /type="search"/)
	assert.match(html, /Show more/)
	assert.equal(html.match(/class="biz-card"/g).length, 25) // 24 editorial + 1 sponsored
	assert.ok(html.indexOf('Sponsored listings') > html.lastIndexOf('Business 23'))
})

test('the websites page shows prices only when the catalog has them', () => {
	const draw = (catalog) => app.render('/business/websites/', { content: { ...app.siteContent, catalog } }).html
	const none = draw(null)
	assert.ok(!/\$\d/.test(none) && /Request a quote/.test(none) && !/No upfront/.test(none))
	const prices = { 'website-essentials': { monthly: 11, setup: 0 }, 'website-growth': { monthly: 22, setup: 0 } }
	const priced = draw({ version: 2, draft: false, prices })
	assert.ok(/No upfront development fee/.test(priced) && /starting at \$11 a month/.test(priced) && !/Draft prices/.test(priced))
	assert.match(draw({ version: 1, draft: true, prices }), /Draft prices for review/)
	assert.ok(!/No upfront/.test(draw({ version: 2, draft: false, prices: { 'website-growth': prices['website-growth'] } })), 'both plans need a price')
})
