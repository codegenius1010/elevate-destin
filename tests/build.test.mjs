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

test('the podcast page introduces the host, with a photo that exists', () => {
	const s = read('podcast/index.html')
	assert.match(s, /Meet the <em>host\.<\/em>/)
	assert.match(s, /more than 100 authors/)
	const src = s.match(/class="host__photo"><img src="([^"]+)"/)?.[1]
	assert.ok(src && existsSync(join(dist, src)), 'host photo missing')
	assert.match(s, /class="host__name">Aaron Gendle</)
})

test('the business page introduces Aaron before the consultation form', () => {
	const s = read('business/index.html')
	const lead = s.indexOf('id="founder-title"')
	assert.ok(lead > 0 && lead < s.indexOf('id="consultation"'))
	assert.match(s, /Aaron Gendle/)
	assert.match(s, /20 years in technology/)
})

test('pages are prerendered with real content (not an empty root)', () => {
	assert.match(read('index.html'), /Good People\. <em>Better Connections\.<\/em>/)
	assert.match(read('events/white-social-2026/index.html'), /Breanne Ponack Photography/)
	assert.match(read('date-nights/index.html'), /A Private Destin Date Night, Entirely Yours\./)
})

test('sitemap lists only published, indexable pages', () => {
	const sm = read('sitemap.xml')
	for (const p of ['/', '/events/', '/events/white-social-2026/', '/events/new-years-eve-2026/', '/podcast/', '/date-nights/', '/date-nights/fire-and-ice/']) assert.ok(sm.includes(`elevatedestin.com${p}<`), `missing ${p}`)
	for (const p of ['/white-social/', '/date-nights/book/', '/date-nights/valentines/', '/date-nights/gift-cards/', '/guides/', '/local-spotlight/']) assert.ok(!sm.includes(`.com${p}<`), `should not list ${p}`)
	for (const f of html) {
		const s = readFileSync(f, 'utf8')
		const canonical = s.match(/rel="canonical" href="([^"]+)"/)[1]
		if (s.includes('content="noindex')) assert.ok(!sm.includes(`<loc>${canonical}</loc>`) || f.includes('white-social'), `${f} is noindex but in sitemap`)
	}
})

test('draft campaigns and the retired guide are not built', () => {
	for (const p of ['date-nights/valentines/index.html', 'date-nights/gift-cards/index.html', 'guides/date-night-ideas-in-destin/index.html']) assert.ok(!existsSync(join(dist, p)), `${p} should not exist`)
})

test('the old /white-social/ URL redirects to the recap', () => {
	const s = read('white-social/index.html')
	assert.match(s, /http-equiv="refresh" content="0; url=\/events\/white-social-2026\/"/)
	assert.match(s, /rel="canonical" href="https:\/\/www\.elevatedestin\.com\/events\/white-social-2026\/"/)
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

test('blog: index is built, and posts are listed only once published', async () => {
	const { default: posts } = await import('../src/content/blog/generated/posts.js')
	assert.ok(existsSync(join(dist, 'blog/index.html')), 'blog index missing')
	const sm = read('sitemap.xml')
	const built = posts.filter((p) => existsSync(join(dist, `blog/${p.slug}/index.html`)))
	for (const p of posts.filter((x) => x.status !== 'published')) assert.ok(!existsSync(join(dist, `blog/${p.slug}/index.html`)), `draft ${p.slug} was built`)
	for (const p of built) {
		const s = read(`blog/${p.slug}/index.html`)
		assert.ok(sm.includes(`/blog/${p.slug}/<`), `${p.slug} missing from sitemap`)
		assert.match(s, /"@type":"BlogPosting"/)
		assert.match(s, /<article /)
		assert.match(s, /id="article-body"/)
		if (p.faqs.length) assert.match(s, /"@type":"FAQPage"/)
	}
	if (!built.length) assert.match(read('blog/index.html'), /noindex/)
})

test('blog: article text is prerendered but never shipped in the JavaScript bundle', async () => {
	const { default: bodies } = await import('../src/content/blog/generated/bodies.js')
	const js = text.filter(([f]) => f.endsWith('.js')).map(([, s]) => s).join('\n')
	for (const [slug, html] of Object.entries(bodies)) {
		// A long run of body text (from the middle of the article) must not appear in any script.
		const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
		const sample = plain.slice(Math.floor(plain.length / 2), Math.floor(plain.length / 2) + 80)
		if (sample.length > 40) assert.ok(!js.includes(sample), `${slug}: article text found in the JS bundle`)
	}
})

// ── Canonical domain, sitemap coverage, and structured data ──
const SITE = 'https://www.elevatedestin.com'
const pagePath = (f) => '/' + f.slice(dist.length + 1).replace(/\\/g, '/').replace(/index\.html$/, '')
const jsonLd = (s) => [...s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]))

test('every absolute URL to our own site uses www (canonicals, og:url, sitemap, robots, JSON-LD)', () => {
	for (const [f, s] of text) assert.ok(!/https?:\/\/elevatedestin\.com/.test(s), `${f} links to the bare domain`)
	for (const f of html) {
		const s = readFileSync(f, 'utf8')
		assert.match(s, new RegExp(`rel="canonical" href="${SITE}/`), `${f} canonical`)
		assert.match(s, new RegExp(`property="og:url" content="${SITE}/`), `${f} og:url`)
	}
	assert.match(read('robots.txt'), new RegExp(`Sitemap: ${SITE}/sitemap.xml`))
})

test('every indexable page is in the sitemap and linked from another page', () => {
	const sm = read('sitemap.xml')
	const linked = new Set()
	for (const f of html) for (const [, href] of readFileSync(f, 'utf8').matchAll(/href="(\/[^"#?]*)/g)) if (pagePath(f) !== href) linked.add(href)
	for (const f of html) {
		const s = readFileSync(f, 'utf8')
		if (s.includes('content="noindex') || f.endsWith('404.html')) continue
		const p = pagePath(f)
		assert.ok(sm.includes(`<loc>${SITE}${p}</loc>`), `${p} is indexable but missing from the sitemap`)
		if (p !== '/') assert.ok(linked.has(p), `${p} is not linked from any other page`)
	}
})

test('Organization JSON-LD on every page, and breadcrumbs on inner pages', () => {
	for (const f of html) {
		if (f.endsWith('404.html') || f.includes('white-social' + (process.platform === 'win32' ? '\\' : '/') + 'index')) continue
		const types = jsonLd(readFileSync(f, 'utf8')).map((d) => d['@type'])
		assert.ok(types.includes('Organization'), `${f} has no Organization`)
		if (pagePath(f) !== '/' && pagePath(f) !== '/onboarding/') assert.ok(types.includes('BreadcrumbList'), `${f} has no BreadcrumbList`)
	}
})

test('Date Nights packages describe a Service with offers, never "in stock" while booking is closed, and no reviews', () => {
	for (const slug of ['fire-and-ice', 'signature-evening']) {
		const s = read(`date-nights/${slug}/index.html`)
		const service = jsonLd(s).find((d) => d['@type'] === 'Service')
		assert.ok(service, `${slug} has no Service`)
		const offers = [service.offers].flat()
		assert.ok(offers.length && offers.every((o) => o.price > 0 && o.priceCurrency === 'USD'), `${slug} offers`)
		assert.ok(!/InStock|PreOrder/.test(JSON.stringify(service)), `${slug} must not claim availability`)
		assert.ok(!/streetAddress|"geo"/.test(s), `${slug} must not publish a location`)
	}
	for (const [f, s] of text) if (f.endsWith('.html')) assert.ok(!/"(AggregateRating|Review)"/.test(s), `${f} has review or rating markup`)
	for (const f of html.filter((x) => x.includes(`blog${process.platform === 'win32' ? '\\' : '/'}`) && !x.endsWith(`blog${process.platform === 'win32' ? '\\' : '/'}index.html`))) {
		assert.ok(jsonLd(readFileSync(f, 'utf8')).some((d) => d['@type'] === 'BlogPosting'), `${f} has no BlogPosting`)
	}
})

test('archived Boudoir Night is not published anywhere, and its old URL redirects', () => {
	assert.ok(!existsSync(join(dist, 'date-nights/boudoir')))
	for (const [f, s] of text) if (!f.endsWith('_redirects')) assert.ok(!/boudoir[ -](night|mini)|couples boudoir|\/date-nights\/boudoir/i.test(s), `${f} mentions an archived boudoir offering`)
	for (const f of html.filter((x) => /[\\/]date-nights[\\/]/.test(x))) assert.ok(!/boudoir/i.test(readFileSync(f, 'utf8')), `${f} mentions boudoir`)
	const v = JSON.parse(readFileSync('vercel.json', 'utf8'))
	assert.ok(v.redirects.some((r) => r.source === '/date-nights/boudoir/' && r.destination === '/date-nights/signature-evening/' && !r.permanent))
})

test('/date-nights/ metadata targets "Destin date night"', () => {
	const s = read('date-nights/index.html')
	const title = s.match(/<title>([^<]+)<\/title>/)[1]
	const description = s.match(/<meta name="description" content="([^"]+)"/)[1]
	assert.ok(title.length < 60 && /Destin Date Night/.test(title), title)
	assert.ok(description.length < 155 && /from \$299/i.test(description), description)
	assert.match(s, /<h1[^>]*>A Private Destin Date Night, Entirely Yours\.<\/h1>/)
	assert.match(s, /property="og:image" content="https:\/\/www\.elevatedestin\.com\/images\/date-nights-og\.jpg"/)
	assert.ok(!s.includes('dn-gallery__slot'), 'empty photo slots must not ship')
	assert.ok(existsSync(join(dist, 'images/date-nights-og.jpg')))
})

test('vercel.json keeps the bare domain and /white-social/ redirecting permanently', () => {
	const v = JSON.parse(readFileSync('vercel.json', 'utf8'))
	assert.ok(v.redirects.some((r) => r.has?.[0]?.value === 'elevatedestin.com' && r.destination.startsWith(SITE) && r.permanent))
	assert.ok(v.redirects.some((r) => r.source === '/white-social/' && r.destination === '/events/white-social-2026/' && r.permanent))
})

const BUSINESS_PAGES = ['business', 'business/websites', 'business/automation', 'business/marketing', 'business/growth-audit']
const visible = (s) => s.replace(/<script[\s\S]*?<\/script>/g, '')

test('every available service is described once, on the page its category links to', async () => {
	const { services, serviceGroups, serviceUrl } = await import('../src/content/services.js')
	const s = read('business/index.html')
	const available = services.filter((x) => x.status === 'available')
	const ld = jsonLd(s).filter((d) => d['@type'] === 'Service')
	assert.deepEqual(ld.map((d) => d.name).sort(), available.map((x) => x.title).sort())
	assert.ok(ld.every((d) => d.provider['@id'] === `${SITE}/#organization` && !d.offers))
	for (const x of available) {
		const [page, anchor] = serviceUrl(x.id).split('#')
		assert.equal(read(`${page}index.html`).split(`id="${anchor}"`).length, 2, x.id)
	}
	for (const g of serviceGroups) {
		assert.ok(s.includes(`id="${g.id}"`), g.id)
		assert.equal(s.split(`href="#${g.id}"`).length - 1, g.problems.length, g.id)
	}
})

test('business pages: one H1, short titles, no invented proof, no claims, and a form on every page', () => {
	for (const p of BUSINESS_PAGES) {
		const s = read(`${p}/index.html`)
		assert.equal(s.match(/<h1/g).length, 1, p)
		assert.ok(s.match(/<title>([^<]+)</)[1].length <= 60, `${p} title`)
		const description = s.match(/<meta name="description" content="([^"]+)"/)[1]
		assert.ok(description.length >= 100 && description.length <= 160, `${p} description: ${description.length}`)
		assert.match(s, /form-fallback|<form/, p)
		assert.ok(!/(launching|coming) soon|testimonial|we guarantee|guaranteed/i.test(visible(s)), p)
		assert.match(s, /property="og:image" content="https:\/\/www\.elevatedestin\.com\/images\/business-og\.jpg"/)
	}
	assert.ok(existsSync(join(dist, 'images/business-og.jpg')))
})

test('prices are published only from an approved catalog', () => {
	const catalog = JSON.parse(readFileSync('content-store/catalog.json', 'utf8'))
	if (process.env.SHOW_DRAFT_PRICING === '1') return
	const shown = catalog.status === 'approved' ? catalog.plans.filter((x) => x.active && x.public) : []
	const allowed = shown.map((x) => x.monthly)
	for (const p of BUSINESS_PAGES) for (const [, n] of visible(read(`${p}/index.html`)).replace(/<!-- -->/g, '').matchAll(/\$(\d+)/g)) assert.ok(n === '0' || allowed.includes(+n), `${p} shows $${n}`)
	const websites = read('business/websites/index.html').replace(/<!-- -->/g, '')
	for (const n of allowed) assert.ok(websites.includes(`$${n}</strong>`), `$${n} is missing`)
	// Prices that aren't public never reach the browser files, even once the website plans are approved.
	const hidden = catalog.plans.filter((x) => !shown.includes(x))
	for (const [f, s] of text.filter(([x]) => x.endsWith('.js'))) {
		assert.ok(!hidden.some((x) => new RegExp(`"?${x.id}"?\\s*:\\s*\\{\\s*"?monthly`).test(s)), `${f} contains a private price`)
		assert.ok(!/monthly"?:\s*(299|599|999)\b/.test(s), `${f} contains a private price`)
	}
})

test('test data, store records and internal modules never ship', () => {
	for (const [f, s] of text) assert.ok(!/(evt|profile|episode|article|authorization|rights)_fixture|fixture-(business|episode)|\(test only\)|authorization_ref|rights_ref|INTEGRATION_MODE|SIGNING_SECRET/i.test(s), f)
	const state = JSON.parse(read('integration/publication-state.json'))
	assert.equal(state.schema_version, '1')
	for (const i of state.items) assert.deepEqual(Object.keys(i).sort(), ['canonical_url', 'content_id', 'revision', 'state', 'type'])
})

test('the generated copy of Elevate OS content matches the store', async () => {
	const { createFileStore } = await import('../server/integration/store.js')
	const { siteEntries } = await import('../server/integration/to-site.js')
	const { importedBusinesses, importedEpisodes } = await import('../src/content/imported.js')
	const { businesses, episodes } = siteEntries(createFileStore('content-store').listContent())
	assert.deepEqual([importedBusinesses, importedEpisodes], [businesses, episodes].map((x) => JSON.parse(JSON.stringify(x))), 'run npm run os -- build')
})

test('the podcast stays separate from sales, and unconfirmed guest benefits are not promised', async () => {
	const { podcastSettings } = await import('../src/content/site.js')
	const s = visible(read('podcast/become-a-guest/index.html'))
	assert.match(s, /Buying a service never affects|buying a service never affects/)
	if (!podcastSettings.guestOffer.confirmed) assert.ok(!/Three short clips|What you receive/.test(s))
	assert.match(s, /30-minute/)
})

test('the onboarding page is unlisted and collects nothing', () => {
	const s = read('onboarding/index.html')
	assert.match(s, /content="noindex/)
	assert.ok(!/<form|<input/.test(s))
	assert.ok(!read('sitemap.xml').includes('/onboarding/'))
})

test('the sticky button and navigation change on the business pages only', () => {
	const sticky = (p) => read(p).match(/class="mobile-join".*?<\/div>/s)?.[0] ?? ''
	assert.match(sticky('business/index.html'), /href="#consultation".*Free Consultation/s)
	for (const p of ['index.html', 'events/index.html', 'partners/index.html', 'about/index.html']) {
		assert.match(sticky(p), /Join the Community/, p)
		assert.ok(!read(p).includes('class="biz"'), p)
	}
	for (const p of BUSINESS_PAGES) {
		assert.match(read(`${p}/index.html`), /class="biz"/)
		assert.match(read(`${p}/index.html`).replace(/<!-- -->/g, ''), /Back to the Elevate Destin community/)
	}
})

test('no server secret names or GHL calls reach the browser bundle', () => {
	for (const [f, s] of text) assert.ok(!/GHL_|leadconnectorhq/.test(s), f)
})
