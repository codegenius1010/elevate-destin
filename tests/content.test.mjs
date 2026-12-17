import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content } from '../src/content/index.js'
import { validateContent } from '../src/content/schema.js'
import { getPastEvents, getUpcomingEvents, isPast, localDate } from '../src/content/queries.js'

const clone = () => structuredClone({ ...content, forms: undefined })
const DEC_17 = Date.parse('2026-12-17T18:00:00Z')

test('site content validates with no errors', () => {
	const { errors } = validateContent(content)
	assert.deepEqual(errors, [])
})

test('private event locations cannot carry an address', () => {
	const c = clone()
	c.events.find((e) => e.slug === 'new-years-eve-2026').location.address = '123 Example St'
	const { errors } = validateContent(c)
	assert.ok(errors.some((e) => e.includes('private locations may not include "address"')))
})

test('Date Nights content cannot contain address or arrival fields', () => {
	const c = clone()
	c.dateNights.settings.arrivalInstructions = 'Gate code 1234'
	c.dateNights.packages[0].address = 'x'
	const { errors } = validateContent(c)
	assert.ok(errors.some((e) => e.includes('arrivalInstructions')))
	assert.ok(errors.some((e) => e.includes('.address')))
})

test('a package cannot go live while booking mode is coming-soon or with unapproved amenities', () => {
	const c = clone()
	c.dateNights.packages[0].status = 'live'
	const { errors } = validateContent(c)
	assert.ok(errors.some((e) => e.includes("bookingMode is 'live'")))
	assert.ok(errors.some((e) => e.includes('cold-plunge')))
})

test('Boudoir Night cannot go live without an approved duration', () => {
	const c = clone()
	c.dateNights.settings.bookingMode = 'live'
	c.dateNights.packages.find((p) => p.id === 'boudoir-night').status = 'live'
	assert.ok(validateContent(c).errors.some((e) => e.includes('approved duration')))
})

test('thin business profiles are rejected', () => {
	const c = clone()
	c.businesses.push({ slug: 'thin-biz', status: 'published', name: 'Thin', category: 'fitness', description: 'Short.', story: ['Too short.'], cover: '/x.webp', sponsored: false })
	assert.ok(validateContent(c).errors.some((e) => e.includes('too thin')))
})

test('service copy cannot contain pricing or savings claims', () => {
	const c = clone()
	c.services[0].summary = 'Save 30% on processing'
	assert.ok(validateContent(c).errors.some((e) => e.includes('pricing')))
})

test('sponsors require documented approval', () => {
	const c = clone()
	c.events.find((e) => e.slug === 'white-social-2026').sponsors.push({ name: 'Unconfirmed Co' })
	assert.ok(validateContent(c).errors.some((e) => e.includes('approved: true')))
})

test('sponsor website must be https and instagram a bare handle', () => {
	const c = clone()
	const sponsors = c.events.find((e) => e.slug === 'white-social-2026').sponsors
	sponsors.push({ name: 'Good Co', url: 'https://goodco.com', instagram: 'good.co_', approved: true })
	assert.deepEqual(validateContent(c).errors.filter((e) => e.includes('Good Co')), [])
	sponsors.push({ name: 'Bad Co', url: 'http://badco.com', instagram: '@badco', approved: true })
	const errors = validateContent(c).errors.filter((e) => e.includes('Bad Co'))
	assert.ok(errors.some((e) => e.includes('https URL')))
	assert.ok(errors.some((e) => e.includes('bare handle')))
})

test('a published guide needs verified third-party entries', () => {
	const c = clone()
	c.dateNights.guides[0].status = 'published'
	assert.ok(validateContent(c).errors.some((e) => e.includes('verified third-party entries')))
})

test('events move from upcoming to past by Emerald Coast date', () => {
	assert.equal(localDate(Date.parse('2027-01-01T04:30:00Z')), '2026-12-31') // 10:30 PM CST on NYE
	const nye = content.events.find((e) => e.slug === 'new-years-eve-2026')
	assert.equal(isPast(nye, Date.parse('2027-01-01T04:30:00Z')), false)
	assert.equal(isPast(nye, Date.parse('2027-01-01T07:00:00Z')), true)
	assert.deepEqual(getUpcomingEvents(content, DEC_17).map((e) => e.slug), ['new-years-eve-2026'])
	assert.deepEqual(getPastEvents(content, DEC_17).map((e) => e.slug), ['white-social-2026'])
})

test('drafts are excluded unless explicitly included', () => {
	const c = clone()
	c.events.push({ ...c.events[0], slug: 'secret-draft', status: 'draft' })
	assert.ok(!getUpcomingEvents(c, DEC_17).some((e) => e.slug === 'secret-draft'))
	assert.ok(getUpcomingEvents(c, DEC_17, { includeDrafts: true }).some((e) => e.slug === 'secret-draft'))
})

test('only approved, processed media is exposed', () => {
	for (const m of Object.values(content.media.byId)) {
		assert.equal(m.approved, true)
		assert.ok(m.src && m.width && m.alt)
	}
	assert.equal(content.media.galleries['white-social-2026'].length, 45)
})
