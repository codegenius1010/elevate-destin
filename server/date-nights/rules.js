// Scheduling and eligibility rules for Elevate Date Nights. Pure functions: no I/O.
// The property is a single private-use resource: one couple at a time.
import { MINUTE, toLocal, weekdayOf, zonedToUtc } from './time.js'

export class BookingError extends Error {
	constructor(code, message) { super(message); this.code = code }
}

/**
 * Template slots for an operating date.
 * calendar: { operatingDates: Set|Array<'YYYY-MM-DD'>, blackouts: Array<{ date, start?, end? }>, closedSlots: Array<'YYYY-MM-DD@HH:MM'>, extraSlots: Array<{date,start,packages,final}> }
 */
export function slotsForDate(date, template, calendar) {
	const operating = new Set(calendar.operatingDates ?? [])
	if (!operating.has(date)) return []
	if ((calendar.blackouts ?? []).some((b) => b.date === date && !b.start)) return []
	const day = template.weekdays[weekdayOf(date)]
	const base = day?.enabled ? day.slots : []
	const extra = (calendar.extraSlots ?? []).filter((s) => s.date === date)
	const closed = new Set(calendar.closedSlots ?? [])
	const all = [...base, ...extra].sort((a, b) => a.start.localeCompare(b.start))
	const lastIndex = all.length - 1
	return all
		.filter((s) => !closed.has(`${date}@${s.start}`))
		.filter((s) => !(calendar.blackouts ?? []).some((b) => b.date === date && b.start && s.start >= b.start && s.start < b.end))
		.map((s) => ({ date, start: s.start, packages: s.packages, final: Boolean(s.final) || all.indexOf(s) === lastIndex, startsAt: zonedToUtc(date, s.start, template.timeZone) }))
}

export const findPackage = (catalog, id) => catalog.packages.find((p) => p.id === id)
export const findAddOn = (catalog, id) => catalog.addOns.find((a) => a.id === id)

/** Which add-ons may be bought with a package (ignores time fit). Excludes anything already included. */
export function eligibleAddOns(catalog, packageId, { selected = [] } = {}) {
	const pkg = findPackage(catalog, packageId)
	if (!pkg) return []
	const included = new Set(pkg.includes ?? [])
	const granted = new Set(selected.map((id) => findAddOn(catalog, id)?.grants).filter(Boolean))
	return catalog.addOns.filter((a) => {
		if (!a.eligible.includes(packageId)) return false
		if (a.provides && included.has(a.provides)) return false // already part of the package
		if (a.requiresPhotography && !included.has('couples-photography') && !granted.has('couples-photography')) return false
		return true
	})
}

/** Validate an add-on selection for a package; returns { prepaid, postSession, extraMinutes, requires }. */
export function validateAddOns(catalog, packageId, addOnIds) {
	const unique = [...new Set(addOnIds)]
	if (unique.length !== addOnIds.length) throw new BookingError('duplicate_add_on', 'Each enhancement can be selected once.')
	const allowed = new Set(eligibleAddOns(catalog, packageId, { selected: unique }).map((a) => a.id))
	const chosen = unique.map((id) => {
		const a = findAddOn(catalog, id)
		if (!a) throw new BookingError('unknown_add_on', `Unknown enhancement "${id}".`)
		if (!allowed.has(id)) throw new BookingError('ineligible_add_on', `${a.name} is not available with this experience.`)
		return a
	})
	return {
		prepaid: chosen.filter((a) => a.timing === 'prepaid'),
		postSession: chosen.filter((a) => a.timing === 'post-session'),
		extraMinutes: chosen.filter((a) => a.timing === 'prepaid').reduce((n, a) => n + (a.extraMinutes ?? 0), 0),
		requires: [...new Set(chosen.flatMap((a) => a.requires ?? []))],
	}
}

/**
 * Compute and validate the time window for a requested reservation.
 * existing: reservations/holds on the property [{ startsAt, endsAt, status }]
 * capabilities: what is currently available, e.g. { photographer: true, projector: false }
 */
export function planReservation({ catalog, template, calendar, existing = [], capabilities = {} }, request) {
	const { packageId, date, start, addOns = [] } = request
	const pkg = findPackage(catalog, packageId)
	if (!pkg) throw new BookingError('unknown_package', 'Unknown experience.')
	if (!pkg.durationMinutes) throw new BookingError('duration_unresolved', `${pkg.name} cannot be scheduled until its duration is approved.`)

	const slot = slotsForDate(date, template, calendar).find((s) => s.start === start)
	if (!slot) throw new BookingError('no_slot', 'That date and time is not available.')
	if (!slot.packages.includes(packageId)) throw new BookingError('package_not_in_slot', `${pkg.name} is not offered at this time.`)
	if (pkg.slotRule === 'final' && !slot.final) throw new BookingError('final_slot_only', `${pkg.name} is only offered in the last slot of the day.`)

	const extras = validateAddOns(catalog, packageId, addOns)
	for (const need of extras.requires) {
		if (need === 'schedule') continue // checked by time fit below
		if (!capabilities[need]) throw new BookingError('fulfillment_unavailable', `An enhancement needs ${need} availability, which is not confirmed for this date.`)
	}

	const minutes = pkg.durationMinutes + extras.extraMinutes
	const startsAt = slot.startsAt
	const endsAt = startsAt + minutes * MINUTE
	const reset = template.resetMinutes * MINUTE

	// No overnight stays: must end on the same local day, by latestEnd.
	const latestEnd = zonedToUtc(date, template.latestEnd, template.timeZone)
	if (endsAt > latestEnd || toLocal(endsAt, template.timeZone).date !== date) throw new BookingError('too_late', 'This would run past our latest end time.')

	// Outdoor quiet time: outdoor amenities must finish by the quiet-time transition.
	const quiet = zonedToUtc(date, template.outdoorQuietTime, template.timeZone)
	const outdoorIds = new Set(catalog.amenities.filter((a) => a.outdoor).map((a) => a.id))
	const usesOutdoor = (pkg.includes ?? []).some((i) => outdoorIds.has(i))
	const outdoorEnd = startsAt + pkg.durationMinutes * MINUTE // extensions are planned as indoor time
	if (usesOutdoor && outdoorEnd > quiet) throw new BookingError('quiet_hours', 'Outdoor amenities close at the 10:00 PM quiet-hour transition.')

	// Extensions may not run into the reset period before the next template slot,
	// unless the owner allows it and that slot is unbooked (then it gets blocked).
	const slots = slotsForDate(date, template, calendar)
	const next = slots.find((s) => s.startsAt > startsAt)
	if (next && endsAt + reset > next.startsAt && !template.allowExtensionIntoOpenSlot) {
		throw new BookingError('extension_conflict', 'That enhancement does not fit before the next reservation window.')
	}

	// Single resource: no overlap with any active reservation or hold, including reset buffers.
	for (const r of existing) {
		if (!isActive(r)) continue
		if (startsAt < r.endsAt + reset && r.startsAt < endsAt + reset) throw new BookingError('conflict', 'That time is no longer available.')
	}

	// One Boudoir Night per operating day.
	if (pkg.maxPerDay) {
		const sameDay = existing.filter((r) => isActive(r) && r.packageId === packageId && r.date === date)
		if (sameDay.length >= pkg.maxPerDay) throw new BookingError('daily_limit', `${pkg.name} is limited to ${pkg.maxPerDay} per day.`)
	}

	return { packageId, date, start, startsAt, endsAt, minutes, addOns: [...extras.prepaid, ...extras.postSession].map((a) => a.id), resetUntil: endsAt + reset }
}

export const ACTIVE_STATUSES = new Set(['hold', 'pending', 'confirmed', 'rescheduled'])
export function isActive(r, now = Date.now()) {
	if (!ACTIVE_STATUSES.has(r.status)) return false
	if (r.status === 'hold' && r.holdExpiresAt <= now) return false
	return true
}

/** Public availability: dates and slot times only, never reservation details. */
export function publicAvailability({ catalog, template, calendar, existing = [] }, date, packageId, now = Date.now()) {
	const out = []
	for (const s of slotsForDate(date, template, calendar)) {
		if (packageId && !s.packages.includes(packageId)) continue
		if (s.startsAt <= now) continue
		const ok = s.packages.filter((p) => {
			if (packageId && p !== packageId) return false
			try { planReservation({ catalog, template, calendar, existing: existing.filter((r) => isActive(r, now)) }, { packageId: p, date, start: s.start }); return true } catch { return false }
		})
		if (ok.length) out.push({ date, start: s.start, packages: ok })
	}
	return out
}
