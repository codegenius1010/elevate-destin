// Launch gate enforcement. Used by the build (scripts/prerender.mjs) and the booking API.
import { readFileSync } from 'node:fs'

export function readLaunchGates(path) {
	return JSON.parse(readFileSync(path, 'utf8')).gates
}

export const openGates = (gates) => Object.entries(gates).filter(([, g]) => g.confirmed !== true || !g.by || !g.date).map(([k]) => k)

/** Throws if anything public claims to be bookable while launch gates are open. */
export function assertLaunchReady({ dateNights, packages, addOns, campaigns }, gates) {
	const live = [
		dateNights.bookingMode === 'live' && 'dateNights.bookingMode',
		...packages.filter((p) => p.status === 'live').map((p) => `package ${p.id}`),
		...addOns.filter((a) => a.status === 'live').map((a) => `add-on ${a.id}`),
		...campaigns.filter((c) => c.status === 'live' || c.salesEnabled).map((c) => `campaign ${c.id}`),
	].filter(Boolean)
	const open = openGates(gates)
	if (live.length && open.length) {
		throw new Error(`Live booking/sales requested (${live.join(', ')}) but launch gates are not confirmed: ${open.join(', ')}`)
	}
	return { live, open }
}
