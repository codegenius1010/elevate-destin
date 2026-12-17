// Checks the production output in dist/. Run `npm run build` first (npm test does this via `pretest`).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = existsSync(dist) ? walk(dist) : []
const html = files.filter((f) => f.endsWith('.html'))
const text = files.filter((f) => /\.(html|js|css|xml|txt|json)$/.test(f)).map((f) => [f, readFileSync(f, 'utf8')])
const read = (p) => readFileSync(join(dist, p), 'utf8')

test('dist exists', () => assert.ok(html.length > 10, 'run npm run build first'))

test('every page has a unique title, a description, and a canonical URL', () => {
	const titles = new Map()
	for (const f of html) {
		const s = readFileSync(f, 'utf8')
		const title = s.match(/<title>([^<]+)<\/title>/)?.[1]
		assert.ok(title, `${f} has no title`)
		assert.match(s, /<meta name="description" content="[^"]{40,}"/, `${f} description`)
		assert.match(s, /<link rel="canonical" href="https:\/\/[^"]+"/, `${f} canonical`)
		if (!f.includes('white-social') && !f.endsWith('404.html')) {
			assert.ok(!titles.has(title), `duplicate title: ${title} (${f}, ${titles.get(title)})`)
			titles.set(title, f)
		}
	}
})

test('pages are prerendered with real content (not an empty root)', () => {
	assert.match(read('index.html'), /Good People\. <em>Better Connections\.<\/em>/)
	assert.match(read('events/white-social-2026/index.html'), /Breanne Ponack Photography/)
	assert.match(read('date-nights/index.html'), /An Evening That’s Entirely Yours\./)
})

test('sitemap lists only published, indexable pages', () => {
	const sm = read('sitemap.xml')
	for (const p of ['/', '/events/', '/events/white-social-2026/', '/events/new-years-eve-2026/', '/podcast/', '/date-nights/', '/date-nights/fire-and-ice/']) assert.ok(sm.includes(`elevatedestin.com${p}<`), `missing ${p}`)
	for (const p of ['/white-social/', '/privacy/', '/date-nights/book/', '/date-nights/valentines/', '/date-nights/gift-cards/', '/guides/', '/local-spotlight/']) assert.ok(!sm.includes(`.com${p}<`), `should not list ${p}`)
	for (const f of html) {
		const s = readFileSync(f, 'utf8')
		const canonical = s.match(/rel="canonical" href="([^"]+)"/)[1]
		if (s.includes('content="noindex')) assert.ok(!sm.includes(`<loc>${canonical}</loc>`) || f.includes('white-social'), `${f} is noindex but in sitemap`)
	}
})

test('draft campaigns and the unverified guide are not built', () => {
	for (const p of ['date-nights/valentines/index.html', 'date-nights/gift-cards/index.html', 'guides/date-night-ideas-in-destin/index.html']) assert.ok(!existsSync(join(dist, p)), `${p} should not exist`)
})

test('the old /white-social/ URL redirects to the recap', () => {
	const s = read('white-social/index.html')
	assert.match(s, /http-equiv="refresh" content="0; url=\/events\/white-social-2026\/"/)
	assert.match(s, /rel="canonical" href="https:\/\/elevatedestin\.com\/events\/white-social-2026\/"/)
	assert.match(read('_redirects'), /\/white-social\/\s+\/events\/white-social-2026\/\s+301/)
})

test('no private or internal data ships in the build', () => {
	const forbidden = [
		/contributionEstimate/i, /financial-assumptions/i, /launch-readiness/i, /floridaDohSpa/i, /hoaNeighborhood/i,
		/custody/i, /arrivalInstructions/i, /accessCode|gateCode|doorCode/i, /\b1013\b|\b1401\b|\b1736\b/,
		/server\/date-nights/, /ops\//,
	]
	for (const [f, s] of text) for (const re of forbidden) assert.ok(!re.test(s), `${f} contains ${re}`)
	// The NYE event is a private residence: no street address or geo data.
	const nye = read('events/new-years-eve-2026/index.html')
	assert.ok(!/"@type":"Event"/.test(nye), 'private event must not emit Event schema with a location')
	assert.ok(!/streetAddress|"geo"/.test(nye))
	assert.ok(!files.some((f) => /\.(jpe?g|png)$/i.test(f) && /Elevate_White_Party/.test(f)), 'original photos must not be published')
})

test('internal links resolve to built pages', () => {
	const built = new Set(html.map((f) => '/' + f.slice(dist.length + 1).replace(/\\/g, '/').replace(/index\.html$/, '')))
	const missing = new Set()
	for (const f of html) {
		for (const [, href] of readFileSync(f, 'utf8').matchAll(/href="(\/[^"#?]*)/g)) {
			if (/\.(svg|css|js|jpg|webp|xml|txt|mp4|png)$/.test(href)) continue
			if (!built.has(href)) missing.add(`${href} (in ${f})`)
		}
	}
	assert.deepEqual([...missing], [])
})

test('all referenced media files exist', () => {
	const missing = new Set()
	for (const f of html) {
		for (const [, src] of readFileSync(f, 'utf8').matchAll(/(?:src|poster|href)="(\/(?:media|images)\/[^"]+)"/g)) if (!existsSync(join(dist, src))) missing.add(src)
		for (const [, set] of readFileSync(f, 'utf8').matchAll(/srcSet="([^"]+)"|srcset="([^"]+)"/g)) for (const part of (set ?? '').split(',')) { const u = part.trim().split(' ')[0]; if (u && !existsSync(join(dist, u))) missing.add(u) }
	}
	assert.deepEqual([...missing], [])
})

test('every image has alt text', () => {
	for (const f of html) for (const [tag] of readFileSync(f, 'utf8').matchAll(/<img\b[^>]*>/g)) assert.match(tag, /\salt="/, `${f}: ${tag.slice(0, 80)}`)
})
