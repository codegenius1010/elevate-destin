import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compilePost, parseFrontMatter } from '../scripts/build-blog.mjs'
import { rank, seasonalFactor } from '../scripts/blog-next.mjs'
import { content } from '../src/content/index.js'
import { validateContent } from '../src/content/schema.js'
import { getPosts } from '../src/content/queries.js'

const DEC_17 = Date.parse('2026-12-17T18:00:00Z')
const words = (n) => Array.from({ length: n }, (_, i) => `word${i % 50}`).join(' ')

function postSource({ title = 'Things to Do in Destin for Couples', keyword = 'things to do in destin for couples', body, extra = '' } = {}) {
	return `---
title: "${title}"
description: "A local guide to the best things to do in Destin for couples, from sunset cruises to a private spa evening for two."
date: 2026-12-01
status: published
cluster: date-nights
primaryKeyword: ${keyword}
secondaryKeywords:
  - romantic things to do in destin
sources:
  - https://example.com/source
factCheckedAt: 2026-12-01
${extra}---

Here are the best things to do in Destin for couples, starting with ${'[Date Nights](/date-nights/)'}.

## Sunsets
${words(350)} See [events](/events/).

## Dinner
${words(350)} Read [about us](/about/#team).

## Frequently asked questions

### Is Destin good for couples?

Yes. ${words(250)}
${body ?? ''}`
}

const withPosts = (...metas) => {
	const c = structuredClone({ ...content, forms: undefined })
	c.blog.posts = metas
	return c
}
const blogErrors = (c) => validateContent(c).errors.filter((e) => e.startsWith('blog/'))

test('front matter: scalars, quotes, and lists', () => {
	const { data, body } = parseFrontMatter('---\ntitle: "A: B"\ntags:\n  - one\n  - "two"\nflag: true\n---\nHello')
	assert.deepEqual(data, { title: 'A: B', tags: ['one', 'two'], flag: true })
	assert.equal(body, 'Hello')
	assert.throws(() => parseFrontMatter('no front matter'), /missing front matter/)
})

test('compiler builds the TOC, FAQs, links, and heading ids', () => {
	const { meta, html } = compilePost(postSource(), 'things-to-do-in-destin-for-couples.md')
	assert.equal(meta.slug, 'things-to-do-in-destin-for-couples')
	assert.deepEqual(meta.toc.map((t) => t.id), ['sunsets', 'dinner', 'frequently-asked-questions'])
	assert.equal(meta.faqs.length, 1)
	assert.equal(meta.faqs[0].question, 'Is Destin good for couples?')
	assert.match(meta.faqs[0].answer, /^Yes\./)
	assert.deepEqual(meta.internalLinks, ['/about/', '/date-nights/', '/events/'])
	assert.ok(meta.wordCount > 900)
	assert.equal(meta.h1Count, 0)
	assert.match(html, /<h2 id="sunsets">Sunsets<\/h2>/)
	assert.match(compilePost(postSource({ body: '[x](https://example.org)' }), 'a.md').html, /href="https:\/\/example\.org" target="_blank" rel="noopener"/)
})

test('a complete post validates with no errors', () => {
	const { meta } = compilePost(postSource(), 'things-to-do-in-destin-for-couples.md')
	assert.deepEqual(blogErrors(withPosts(meta)), [])
})

test('publishing rules: thin, off-keyword, unsourced, and H1 posts are rejected', () => {
	const ok = compilePost(postSource(), 'a.md').meta
	const thin = { ...ok, slug: 'thin', primaryKeyword: 'thin one', title: 'Thin One', wordCount: 300 }
	const offKeyword = { ...ok, slug: 'off', title: 'Romantic Evenings on the Coast', primaryKeyword: 'destin nightlife' }
	const unsourced = { ...ok, slug: 'nosrc', primaryKeyword: 'no sources here', title: 'No Sources Here', sources: [], factCheckedAt: null }
	const h1 = { ...ok, slug: 'h1', primaryKeyword: 'heading one', title: 'Heading One', h1Count: 1 }
	const errors = blogErrors(withPosts(thin, offKeyword, unsourced, h1)).join('\n')
	assert.match(errors, /blog\/thin: .*too thin/)
	assert.match(errors, /blog\/off: the title must contain the primary keyword/)
	assert.match(errors, /blog\/nosrc: sources must list/)
	assert.match(errors, /blog\/nosrc: factCheckedAt/)
	assert.match(errors, /blog\/h1: do not use "# " headings/)
})

test('two posts cannot target the same primary keyword', () => {
	const a = compilePost(postSource(), 'a.md').meta
	const errors = blogErrors(withPosts(a, { ...a, slug: 'b' }))
	assert.ok(errors.some((e) => e.includes('already targeted by blog/a')))
})

test('drafts are ignored by validation and never listed', () => {
	const draft = { ...compilePost(postSource(), 'a.md').meta, status: 'draft', wordCount: 10, sources: [] }
	const c = withPosts(draft)
	assert.deepEqual(blogErrors(c), [])
	assert.equal(getPosts(c, DEC_17).length, 0)
	assert.equal(getPosts(c, DEC_17, { includeDrafts: true }).length, 1)
})

test('a future date schedules a post', () => {
	const post = compilePost(postSource(), 'a.md').meta
	const c = withPosts({ ...post, date: '2026-12-20', updated: '2026-12-20' })
	assert.equal(getPosts(c, DEC_17).length, 0)
	assert.equal(getPosts(c, Date.parse('2026-12-20T18:00:00Z')).length, 1)
})

test('queue: seasonal boost, covered keywords skipped, "next" first', () => {
	const today = new Date('2026-12-17T12:00:00Z')
	assert.equal(seasonalFactor(12, today), 2)
	assert.equal(seasonalFactor(2, today), 3)
	assert.equal(seasonalFactor(7, today), 1)
	assert.equal(seasonalFactor(null, today), 1)
	const plan = { items: [
		{ id: 'a', primaryKeyword: 'big keyword', volume: 10000, kd: 0, relevance: 3, status: 'queued' },
		{ id: 'b', primaryKeyword: 'small keyword', volume: 10, kd: 0, relevance: 1, status: 'next' },
		{ id: 'c', primaryKeyword: 'done keyword', volume: 5000, kd: 0, relevance: 3, status: 'queued' },
		{ id: 'd', primaryKeyword: 'published', volume: 5000, kd: 0, relevance: 3, status: 'published' },
	] }
	const ranked = rank(plan, [{ primaryKeyword: 'Done Keyword' }], today)
	assert.deepEqual(ranked.map((i) => i.id), ['b', 'a'])
})

test('the keyword plan is well formed and has no duplicate primary keywords', async () => {
	const { readFileSync } = await import('node:fs')
	const plan = JSON.parse(readFileSync('seo/keyword-plan.json', 'utf8'))
	const clusters = new Set(content.blog.clusters.map((c) => c.id))
	const seen = new Set()
	for (const i of plan.items) {
		assert.ok(i.id && i.primaryKeyword, `item ${i.id} needs id and primaryKeyword`)
		assert.ok(!seen.has(i.primaryKeyword.toLowerCase()), `duplicate primary keyword ${i.primaryKeyword}`)
		seen.add(i.primaryKeyword.toLowerCase())
		assert.ok(clusters.has(i.cluster) && clusters.has(i.cta), `${i.id}: unknown cluster or cta`)
		assert.ok([1, 2, 3].includes(i.relevance), `${i.id}: relevance must be 1-3`)
		assert.ok(['queued', 'next', 'draft', 'published', 'skipped'].includes(i.status), `${i.id}: bad status ${i.status}`)
	}
})

test('apostrophes do not break the title keyword check', () => {
	const { meta } = compilePost(postSource({ title: "New Year's Eve in Destin for Couples", keyword: 'new years eve in destin' }), 'nye.md')
	assert.ok(!blogErrors(withPosts(meta)).some((e) => e.includes('title must contain')))
})

test('related posts: picked in front matter, and must be published posts', () => {
	const extra = 'related:\n  - b\n  - missing\n'
	const a = compilePost(postSource({ extra }), 'a.md').meta
	assert.deepEqual(a.related, ['b', 'missing'])
	const b = { ...compilePost(postSource({ title: 'Romantic Restaurants in Destin', keyword: 'romantic restaurants in destin' }), 'b.md').meta, cluster: 'social' }
	const errors = blogErrors(withPosts(a, b))
	assert.ok(errors.some((e) => e.includes('related post "missing" is not a published post')))
	assert.ok(!errors.some((e) => e.includes('related post "b"')))
})

test('an in-body media: image becomes a responsive figure; unknown ids and missing alt fail', () => {
	const { html } = compilePost(postSource({ body: 'Intro.\n\n![Boats at a sandbar](media:bs-crab-island)\n\nMore.' }), 'a.md')
	assert.match(html, /<figure class="post__figure"><img src="\/media\/blog\/photos\/bs-crab-island-960\.webp" srcset="[^"]+480w[^"]+" sizes="[^"]+" width="\d+" height="\d+" alt="Boats at a sandbar" loading="lazy"/)
	assert.doesNotMatch(html, /<p><figure/)
	assert.throws(() => compilePost(postSource({ body: 'Intro.\n\n![x](media:bs-nope)\n\nMore.' }), 'a.md'), /unknown in-body image/)
	assert.throws(() => compilePost(postSource({ body: 'Intro.\n\n![](media:bs-crab-island)\n\nMore.' }), 'a.md'), /needs alt text/)
	assert.throws(() => compilePost(postSource({ body: 'Text ![x](media:bs-crab-island) inline.' }), 'a.md'), /its own line/)
})
