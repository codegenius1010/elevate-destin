// Where content from Elevate OS is kept, and the rules for changing it. The real store is the content-store/
// folder, committed to Git: every change is reviewable, previewed by Vercel, and can be rolled back.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { validateEvent } from './contract.js'

const stable = (v) => (Array.isArray(v) ? v.map(stable) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stable(v[k])])) : v)
export const hash = (v) => createHash('sha256').update(JSON.stringify(stable(v))).digest('hex')

export function createMemoryStore({ catalog = null } = {}) {
	const content = new Map()
	const events = new Map()
	let current = catalog
	return {
		getContent: (id) => structuredClone(content.get(id) ?? null), putContent: (r) => { content.set(r.content_id, structuredClone(r)) }, listContent: () => [...content.values()].map((r) => structuredClone(r)),
		getEvent: (id) => events.get(id) ?? null, putEvent: (id, h) => { events.set(id, h) },
		getCatalog: () => current, putCatalog: (c) => { current = c },
	}
}

export function createFileStore(dir) {
	const read = (f, fallback) => (existsSync(join(dir, f)) ? JSON.parse(readFileSync(join(dir, f), 'utf8')) : fallback)
	const write = (f, v) => writeFileSync(join(dir, f), `${JSON.stringify(v, null, 2)}\n`)
	mkdirSync(join(dir, 'content'), { recursive: true })
	return {
		// IDs are checked against the contract's pattern before they get here, so they're safe as file names.
		getContent: (id) => read(`content/${id}.json`, null), putContent: (r) => write(`content/${r.content_id}.json`, r),
		listContent: () => readdirSync(join(dir, 'content')).filter((f) => f.endsWith('.json')).sort().map((f) => read(`content/${f}`)),
		getEvent: (id) => read('events.json', {})[id] ?? null, putEvent: (id, h) => write('events.json', { ...read('events.json', {}), [id]: h }),
		getCatalog: () => read('catalog.json', null), putCatalog: (c) => write('catalog.json', c),
	}
}

/**
 * Applies one event. Returns { status: 'applied' | 'duplicate' | 'rejected', reason?, errors? }.
 * Record: { content_id, type, slug, latest: <draft>, published: <draft> | null, removed_revision, publication_ref }
 */
export function applyEvent(store, event, options = {}) {
	const reject = (reason, errors) => ({ status: 'rejected', reason, ...(errors ? { errors } : {}) })
	const errors = validateEvent(event, options)
	if (errors.length) return reject('invalid', errors)
	const h = hash(event)
	const seen = store.getEvent(event.event_id)
	if (seen) return seen === h ? { status: 'duplicate' } : reject('event-id-reused')
	const done = () => { store.putEvent(event.event_id, h); return { status: 'applied' } }

	if (event.event_type === 'catalog.approved.v1') {
		const old = store.getCatalog()
		// A draft can be approved at the same version; an approved catalog can only move forward.
		if (old && (event.catalog.catalog_version < old.catalog_version || (old.status === 'approved' && event.catalog.catalog_version === old.catalog_version))) return reject('stale-catalog')
		store.putCatalog({ catalog_version: event.catalog.catalog_version, status: 'approved', currency: event.catalog.currency, effective_at: event.catalog.effective_at, authorization_ref: event.catalog.authorization_ref, plans: event.catalog.plans })
		return done()
	}

	if (event.event_type === 'content.draft.upsert.v1') {
		const c = event.content
		const rec = store.getContent(c.content_id)
		if (rec && hash(rec.latest) === hash(c)) return done() // the same revision, sent under a new event
		if (rec && c.revision <= rec.latest.revision) return reject('stale-revision')
		if (rec && rec.type !== c.type) return reject('type-changed')
		if (rec?.published && rec.published.slug !== c.slug) return reject('published-slug-changed')
		if (store.listContent().some((r) => r.content_id !== c.content_id && r.type === c.type && r.slug === c.slug)) return reject('slug-taken')
		store.putContent({ content_id: c.content_id, type: c.type, slug: c.slug, latest: c, published: rec?.published ?? null, removed_revision: rec?.removed_revision ?? 0, publication_ref: rec?.publication_ref ?? null })
		return done()
	}

	const { content_id, revision, action, authorization_ref } = event.publication
	const rec = store.getContent(content_id)
	if (!rec) return reject('unknown-content')
	if (action === 'unpublish') {
		// Removing content always works, and blocks every revision seen so far from coming back.
		store.putContent({ ...rec, published: null, removed_revision: rec.latest.revision, publication_ref: authorization_ref })
		return done()
	}
	if (rec.latest.revision !== revision) return reject('revision-mismatch')
	if (revision <= rec.removed_revision) return reject('revision-removed')
	if (rec.latest.rights_status !== 'approved') return reject('rights-not-approved')
	store.putContent({ ...rec, published: rec.latest, publication_ref: authorization_ref })
	return done()
}
