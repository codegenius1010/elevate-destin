// Time helpers for America/Chicago with correct daylight-saving handling.
// All instants are stored as UTC ISO strings; local wall times are derived via Intl.

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

function offsetMinutes(instantMs, timeZone) {
	const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
		timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
	}).formatToParts(new Date(instantMs)).map((p) => [p.type, p.value]))
	const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second)
	return (asUtc - instantMs) / 60000
}

/** Local wall time ("2027-03-14", "19:30") in a zone → UTC epoch ms. Rejects times skipped by DST. */
export function zonedToUtc(date, time, timeZone) {
	const [y, mo, d] = date.split('-').map(Number)
	const [h, mi] = time.split(':').map(Number)
	const guess = Date.UTC(y, mo - 1, d, h, mi)
	let ms = guess - offsetMinutes(guess, timeZone) * 60000
	ms = guess - offsetMinutes(ms, timeZone) * 60000 // second pass settles DST boundaries
	const back = toLocal(ms, timeZone)
	if (back.date !== date || back.time !== time.padStart(5, '0')) throw new Error(`Nonexistent local time ${date} ${time} in ${timeZone}`)
	return ms
}

export function toLocal(ms, timeZone) {
	const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
		timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
	}).formatToParts(new Date(ms)).map((p) => [p.type, p.value]))
	return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` }
}

export function weekdayOf(date) {
	const [y, m, d] = date.split('-').map(Number)
	return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
}

export const MINUTE = 60000
