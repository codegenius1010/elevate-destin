#!/usr/bin/env node
// Compiles blog posts (src/content/blog/posts/*.md) into two generated modules:
//   src/content/blog/generated/posts.js   metadata only (title, dates, keywords, TOC, FAQs, links).
//                                         Part of site content, so it ships to the browser: keep it small.
//   src/content/blog/generated/bodies.js  article HTML, keyed by slug. Imported only by the
//                                         prerenderer (and the dev server), never by the client bundle.
//
//   node scripts/build-blog.mjs           regenerate (runs automatically before dev and build)
//
// Front matter is a small YAML subset: `key: value` lines and `key:` followed by `  - item` lines.
// Content policy (lengths, keywords, word count, sources) is enforced in src/content/schema.js;
// internal links are checked against real routes in scripts/prerender.mjs.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Marked } from 'marked'
import blogStock from '../src/content/media/generated/blog-stock.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const postsDir = join(root, 'src/content/blog/posts')
const outDir = join(root, 'src/content/blog/generated')

// In-body photos: a paragraph that is only `![alt](media:<id>)` (optionally `"caption"`) becomes a
// responsive <figure>, using the processed sizes from the blog-stock collection. Unknown ids fail the build.
export const BODY_IMAGE_SIZES = '(max-width: 900px) 100vw, 760px'
function bodyFigure({ href, title, text }, file) {
	const id = href.slice('media:'.length)
	const m = blogStock[id]
	if (!m) throw new Error(`${file}: unknown in-body image "${id}" (process it into the blog-stock collection first)`)
	if (!text.trim()) throw new Error(`${file}: in-body image "${id}" needs alt text: ![alt](media:${id})`)
	const cap = title ? `<figcaption>${attr(title)}</figcaption>` : ''
	return `<figure class="post__figure"><img src="${m.src}" srcset="${m.srcset}" sizes="${BODY_IMAGE_SIZES}" width="${m.width}" height="${m.height}" alt="${attr(text)}" loading="lazy" decoding="async" style="background:${m.color}" />${cap}</figure>
`
}

export const slugify = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const attr = (s) => String(s).replace(/&(?!(?:[a-z]+|#\d+);)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()

export function parseFrontMatter(raw, file = 'post') {
	const m = raw.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
	if (!m) throw new Error(`${file}: missing front matter (--- ... ---) at the top`)
	const data = {}
	let listKey = null
	for (const [i, line] of m[1].split(/\r?\n/).entries()) {
		if (!line.trim() || line.trim().startsWith('#')) continue
		const item = line.match(/^\s+-\s+(.*)$/)
		if (item) {
			if (!listKey) throw new Error(`${file}: front matter line ${i + 1} is a list item without a key`)
			data[listKey].push(unquote(item[1]))
			continue
		}
		const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/)
		if (!kv) throw new Error(`${file}: cannot read front matter line ${i + 1}: "${line}"`)
		const [, key, value] = kv
		if (value === '') { data[key] = []; listKey = key } else { data[key] = unquote(value); listKey = null }
	}
	return { data, body: m[2] }
}

function unquote(v) {
	const s = v.trim()
	if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1)
	if (s === 'true' || s === 'false') return s === 'true'
	return s
}

/** Render one post. Returns { meta, html }. */
export function compilePost(raw, file) {
	const { data, body } = parseFrontMatter(raw, file)
	const slug = data.slug ?? basename(file, '.md')
	const toc = []
	const faqs = []
	const internalLinks = new Set()
	const externalLinks = new Set()
	const usedIds = new Set()
	let h1Count = 0

	const marked = new Marked({ gfm: true })
	marked.use({
		renderer: {
			heading({ tokens, depth }) {
				const html = this.parser.parseInline(tokens)
				if (depth === 1) h1Count++
				let id = slugify(html) || `section-${usedIds.size + 1}`
				while (usedIds.has(id)) id += '-2'
				usedIds.add(id)
				if (depth === 2) toc.push({ id, text: plain(html) })
				return `<h${depth} id="${id}">${html}</h${depth}>\n`
			},
			link({ href, title, tokens }) {
				const text = this.parser.parseInline(tokens)
				const t = title ? ` title="${attr(title)}"` : ''
				if (/^https?:\/\//.test(href)) {
					externalLinks.add(href)
					return `<a href="${attr(href)}"${t} target="_blank" rel="noopener">${text}</a>`
				}
				if (href.startsWith('/')) internalLinks.add(href.split('#')[0].replace(/([^/])$/, '$1/'))
				return `<a href="${attr(href)}"${t}>${text}</a>`
			},
			paragraph({ tokens }) {
				const only = tokens.filter((t) => !(t.type === 'text' && !t.text.trim()))
				if (only.length === 1 && only[0].type === 'image' && only[0].href.startsWith('media:')) return bodyFigure(only[0], file)
				return `<p>${this.parser.parseInline(tokens)}</p>\n`
			},
			image({ href, title, text }) {
				if (href.startsWith('media:')) throw new Error(`${file}: put in-body image "${href}" on its own line, as its own paragraph`)
				return `<img src="${attr(href)}" alt="${attr(text)}"${title ? ` title="${attr(title)}"` : ''} loading="lazy" decoding="async" />`
			},
		},
	})

	// FAQs: every ### question under a "## Frequently asked questions" (or "## FAQ") section.
	let inFaq = false
	let current = null
	for (const tok of marked.lexer(body)) {
		if (tok.type === 'heading' && tok.depth === 2) { inFaq = /frequently asked|^faqs?\b/i.test(tok.text); current = null; continue }
		if (!inFaq) continue
		if (tok.type === 'heading' && tok.depth === 3) { current = { question: tok.text.trim(), answer: '' }; faqs.push(current); continue }
		if (current && tok.type !== 'space') current.answer = `${current.answer} ${plain(marked.parse(tok.raw))}`.trim()
	}

	const html = marked.parse(body)
	const words = plain(html).split(' ').filter(Boolean).length
	const list = (v) => (Array.isArray(v) ? v : v ? [v] : [])
	const meta = {
		slug,
		title: data.title,
		seoTitle: data.seoTitle ?? null,
		description: data.description,
		status: data.status ?? 'draft',
		date: data.date,
		updated: data.updated ?? data.date,
		cluster: data.cluster,
		cta: data.cta ?? data.cluster,
		primaryKeyword: data.primaryKeyword,
		secondaryKeywords: list(data.secondaryKeywords),
		image: data.image ?? null,
		imageAlt: data.imageAlt ?? null,
		author: data.author ?? 'Elevate Destin',
		sources: list(data.sources),
		related: list(data.related),
		factCheckedAt: data.factCheckedAt ?? null,
		excerpt: plain(marked.parse(body.split(/\r?\n\r?\n/).find((p) => p.trim() && !p.trim().startsWith('#')) ?? '')).slice(0, 300),
		toc,
		faqs,
		internalLinks: [...internalLinks].sort(),
		externalLinks: [...externalLinks].sort(),
		wordCount: words,
		readingMinutes: Math.max(1, Math.round(words / 230)),
		h1Count,
	}
	return { meta, html }
}

export function buildBlog({ dir = postsDir, out = outDir, write = true } = {}) {
	const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort()
	const posts = []
	const bodies = {}
	for (const f of files) {
		const { meta, html } = compilePost(readFileSync(join(dir, f), 'utf8'), f)
		posts.push(meta)
		bodies[meta.slug] = html
	}
	if (write) {
		mkdirSync(out, { recursive: true })
		const header = '// Generated by scripts/build-blog.mjs from src/content/blog/posts/*.md. Do not edit.\n'
		writeIfChanged(join(out, 'posts.js'), `${header}export default ${JSON.stringify(posts, null, '\t')}\n`)
		writeIfChanged(join(out, 'bodies.js'), `${header}export default ${JSON.stringify(bodies, null, '\t')}\n`)
	}
	return { posts, bodies }
}

function writeIfChanged(file, text) {
	let old = null
	try { old = readFileSync(file, 'utf8') } catch { /* new file */ }
	if (old !== text) writeFileSync(file, text)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const { posts } = buildBlog()
	const live = posts.filter((p) => p.status === 'published').length
	console.log(`  Blog: ${posts.length} post(s), ${live} published`)
}
