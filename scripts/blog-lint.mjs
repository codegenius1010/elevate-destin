#!/usr/bin/env node
// Validates blog posts without writing anything (safe to run while other posts are being written).
//
//   npm run blog:lint                    every post
//   npm run blog:lint -- <slug> [...]    only these posts
//
// Runs the same publishing rules as the build (src/content/schema.js) and checks that every
// internal link points at a page the build will create. `npm run check` is still the final gate.

import { buildBlog } from './build-blog.mjs'
import { content } from '../src/content/index.js'
import { validateContent } from '../src/content/schema.js'
import { getPosts, localDate } from '../src/content/queries.js'

const only = process.argv.slice(2).filter((a) => !a.startsWith('-'))
const { posts } = buildBlog({ write: false })
const c = { ...content, blog: { ...content.blog, posts } }
const now = Date.now()
const today = localDate(now)

const published = (list) => list.filter((x) => x.status === 'published')
const known = new Set([
	'/', '/events/', '/podcast/', '/podcast/become-a-guest/', '/local-spotlight/', '/business/', '/partners/', '/about/', '/privacy/',
	'/date-nights/', '/date-nights/book/', '/blog/',
	...published(c.events).map((e) => `/events/${e.slug}/`),
	...published(c.episodes).map((e) => `/podcast/${e.slug}/`),
	...published(c.businesses).map((b) => `/local-spotlight/${b.slug}/`),
	...c.dateNights.packages.filter((p) => p.status !== 'draft').map((p) => `/date-nights/${p.slug}/`),
	...c.dateNights.campaigns.filter((x) => x.slug && x.status !== 'draft').map((x) => `/date-nights/${x.slug}/`),
	...c.dateNights.guides.filter((g) => g.status === 'published').map((g) => `/guides/${g.slug}/`),
	...getPosts(c, now).map((p) => `/blog/${p.slug}/`),
])

const wanted = (slug) => !only.length || only.includes(slug)
const { errors, warnings } = validateContent(c)
const mine = (list) => list.filter((m) => { const s = m.match(/^blog\/([^:/]+)/)?.[1]; return s && wanted(s) })
const errs = mine(errors)
for (const p of posts.filter((x) => wanted(x.slug) && x.status === 'published')) {
	for (const l of p.internalLinks) if (!known.has(l)) errs.push(`blog/${p.slug}: links to ${l}, which is not a published page`)
	if (p.date > today) warnings.push(`blog/${p.slug}: dated ${p.date}, so it stays hidden until then`)
}
for (const w of mine(warnings)) console.warn(`  warning  ${w}`)
for (const e of errs) console.error(`  error    ${e}`)
const checked = posts.filter((x) => wanted(x.slug))
if (only.length && checked.length < only.length) { console.error(`  error    no post file for: ${only.filter((s) => !posts.some((p) => p.slug === s)).join(', ')}`); process.exit(1) }
for (const p of checked) console.log(`  ${p.status.padEnd(9)} ${p.slug}  (${p.wordCount} words, ${p.internalLinks.length} internal links, ${p.sources.length} sources)`)
process.exit(errs.length ? 1 : 0)
