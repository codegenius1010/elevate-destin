#!/usr/bin/env node
// Picks the next article to write from seo/keyword-plan.json.
//
//   npm run blog:next                 ranked queue (top 10) and the pick
//   npm run blog:next -- --json       the pick as JSON (for the seo-blog skill)
//   npm run blog:next -- --date 2027-01-05   rank as of another date
//
// Scoring (also documented in the plan): sqrt(volume) x relevance^2 x seasonal / (1 + kd/20).
// Seasonal: x3 from 2 to 10 weeks before the peak month, x2 during it. Items already
// covered by a post (same primary keyword) are skipped even if the plan was not updated.
// Set an item's status to "next" to write it before everything else.

import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildBlog } from './build-blog.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const option = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null }

export function seasonalFactor(peakMonth, today) {
	if (!peakMonth) return 1
	const month = today.getUTCMonth() + 1
	if (month === peakMonth) return 2
	let year = today.getUTCFullYear()
	if (peakMonth < month) year++
	const weeks = (Date.UTC(year, peakMonth - 1, 1) - today.getTime()) / (7 * 864e5)
	return weeks >= 2 && weeks <= 10 ? 3 : weeks < 2 ? 2 : 1
}

export const score = (item, today) =>
	Math.round((Math.sqrt(item.volume ?? 0) * (item.relevance ?? 1) ** 2 * seasonalFactor(item.peakMonth, today)) / (1 + (item.kd ?? 20) / 20))

export function rank(plan, posts, today) {
	const covered = new Set(posts.map((p) => String(p.primaryKeyword ?? '').toLowerCase()))
	return plan.items
		.filter((i) => ['queued', 'next'].includes(i.status) && !covered.has(i.primaryKeyword.toLowerCase()))
		.map((i) => ({ ...i, score: score(i, today), seasonal: seasonalFactor(i.peakMonth, today) }))
		.sort((a, b) => (b.status === 'next') - (a.status === 'next') || b.score - a.score)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const plan = JSON.parse(readFileSync(join(root, 'seo/keyword-plan.json'), 'utf8'))
	const { posts } = buildBlog({ write: false })
	const today = new Date(`${option('--date') ?? new Date().toISOString().slice(0, 10)}T12:00:00Z`)
	const ranked = rank(plan, posts, today)
	const queued = ranked.length
	if (flag('--json')) {
		console.log(JSON.stringify({ pick: ranked[0] ?? null, queued, existingPosts: posts.map((p) => ({ slug: p.slug, title: p.title, cluster: p.cluster, primaryKeyword: p.primaryKeyword, status: p.status })) }, null, 2))
	} else {
		console.log(`Queue on ${today.toISOString().slice(0, 10)}: ${queued} article(s) left\n`)
		for (const [n, i] of ranked.slice(0, 10).entries()) {
			console.log(`${String(n + 1).padStart(2)}. ${String(i.score).padStart(4)}  ${i.primaryKeyword}  (${i.volume}/mo, kd ${i.kd ?? '?'}, ${i.cluster}${i.seasonal > 1 ? `, seasonal x${i.seasonal}` : ''})`)
		}
		if (queued < 8) console.log('\nThe queue is running low: refresh keyword research (see the seo-blog skill, step "Refill the plan").')
	}
}
