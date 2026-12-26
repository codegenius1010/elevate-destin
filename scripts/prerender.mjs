#!/usr/bin/env node
// Writes static HTML for every route into dist/, plus sitemap.xml, robots.txt, and 404.html.
// Runs after `vite build` (client) and `vite build --ssr src/entry-server.jsx --outDir .ssr`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrEntry = join(root, '.ssr', 'entry-server.js')
const { render, listRoutes, validateContent, siteContent } = await import(pathToFileURL(ssrEntry).href)

// 1. Validate content. Errors stop the build so bad content never ships.
const { errors, warnings } = validateContent(siteContent)
for (const w of warnings) console.warn(`  warning  ${w}`)
if (errors.length) {
	for (const e of errors) console.error(`  error    ${e}`)
	console.error(`\nContent validation failed with ${errors.length} error(s).`)
	process.exit(1)
}

// 1a. Records from Elevate OS: test data never ships.
const { createFileStore } = await import(pathToFileURL(join(root, 'server/integration/store.js')).href)
const { publicationState } = await import(pathToFileURL(join(root, 'server/integration/to-site.js')).href)
const osRecords = createFileStore(join(root, 'content-store')).listContent()
const testRecords = osRecords.filter((r) => /fixture/i.test(JSON.stringify([r.content_id, r.slug])))
if (testRecords.length) {
	console.error(`  error    content-store/ holds test records: ${testRecords.map((r) => r.content_id).join(', ')}`)
	process.exit(1)
}

// 1b. Launch gates: nothing may be bookable or sold while any gate is unconfirmed.
const { readLaunchGates, assertLaunchReady } = await import(pathToFileURL(join(root, 'server/date-nights/launch-gates.js')).href)
const dn = siteContent.dateNights
const gateStatus = assertLaunchReady({ dateNights: dn.settings, packages: dn.packages, addOns: dn.addOns, campaigns: dn.campaigns }, readLaunchGates(join(root, 'ops/launch-readiness.json')))
console.log(`  Date Nights: booking mode "${dn.settings.bookingMode}", ${gateStatus.open.length} launch gate(s) open`)

// 2. Render each route. A fixed "now" keeps the HTML and hydration in agreement.
const now = process.env.BUILD_DATE ? Date.parse(process.env.BUILD_DATE) : Date.now()
const template = readFileSync(join(dist, 'index.html'), 'utf8')
// The data tag records which page was prerendered, so the client never hydrates mismatched HTML.
const dataTag = (path) => `<script id="ed-data" type="application/json">${JSON.stringify({ now, path })}</script>`
const page = ({ html, head }, path) => template.replace('<!--app-head-->', head).replace('<!--app-html-->', html).replace('<!--app-data-->', dataTag(path))

const routes = listRoutes(siteContent, now)

// 2b. Blog posts may only link to pages that are actually built (no links to drafts or typos).
const built = new Set(routes.map((r) => r.path))
const linkErrors = siteContent.blog.posts
	.filter((p) => built.has(`/blog/${p.slug}/`))
	.flatMap((p) => p.internalLinks.filter((l) => !built.has(l)).map((l) => `blog/${p.slug}: links to ${l}, which is not a published page`))
if (linkErrors.length) {
	for (const e of linkErrors) console.error(`  error    ${e}`)
	process.exit(1)
}
for (const route of routes) {
	const result = render(route.path, { now })
	if (result.status === 404) throw new Error(`Route ${route.path} is listed but resolves to 404`)
	const file = join(dist, route.path, 'index.html')
	mkdirSync(dirname(file), { recursive: true })
	writeFileSync(file, page(result, route.path))
	console.log(`  ${String(result.status).padEnd(4)}${route.path}`)
}
writeFileSync(join(dist, '404.html'), page(render('/__not-found__/', { now }), '/__not-found__/'))

// 3. Sitemap and robots: only published, indexable pages.
const { url } = siteContent.site
const today = new Date(now).toISOString().slice(0, 10)
const urls = routes.filter((r) => r.sitemap).map((r) => `  <url><loc>${url}${r.path}</loc><lastmod>${r.lastmod ?? today}</lastmod>${r.priority ? `<priority>${r.priority}</priority>` : ''}</url>`)
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`)

// 3b. What's live from Elevate OS (IDs, revisions and URLs only), so it can confirm its publications.
mkdirSync(join(dist, 'integration'), { recursive: true })
writeFileSync(join(dist, 'integration/publication-state.json'), `${JSON.stringify(publicationState(osRecords, { siteUrl: url, generatedAt: new Date(now).toISOString() }))}\n`)

rmSync(join(root, '.ssr'), { recursive: true, force: true })
console.log(`\nPrerendered ${routes.length} routes + 404.html, sitemap.xml (${urls.length} URLs), robots.txt`)
if (!existsSync(join(dist, '_redirects'))) console.warn('  note: public/_redirects missing; /white-social/ will rely on the meta refresh only')
