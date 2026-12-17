// Owner-only reporting math. Never import this from src/ (it would ship to browsers).
// Inputs: reservations from the store, slots offered, and the owner's cost assumptions
// (ops/financial-assumptions.json). Assumption figures are planning estimates, not results.

const REVENUE_STATUSES = new Set(['confirmed', 'rescheduled', 'completed'])

export function occupancy(slotsOffered, reservations) {
	const booked = reservations.filter((r) => REVENUE_STATUSES.has(r.status)).length
	return { available: slotsOffered, booked, rate: slotsOffered ? booked / slotsOffered : 0 }
}

export function revenueSummary(reservations, catalog) {
	const byPackage = {}
	const byCampaign = {}
	let enhancements = 0
	let refunds = 0
	let credits = 0
	for (const r of reservations) {
		if (r.status === 'refunded') { refunds += r.payment.amountPaid; continue }
		if (r.status === 'credit_issued') { credits += r.payment.amountPaid; continue }
		if (!REVENUE_STATUSES.has(r.status)) continue
		const key = r.collectionId ? `${r.packageId}:${r.collectionId}` : r.packageId
		byPackage[key] = (byPackage[key] ?? 0) + r.price.base
		if (r.campaignId) byCampaign[r.campaignId] = (byCampaign[r.campaignId] ?? 0) + r.price.total
		enhancements += r.price.addOnTotal
	}
	const gross = Object.values(byPackage).reduce((a, b) => a + b, 0) + enhancements
	const count = reservations.filter((r) => REVENUE_STATUSES.has(r.status)).length
	return { gross, byPackage, byCampaign, enhancements, refunds, credits, revenuePerReservation: count ? gross / count : 0 }
}

/**
 * Estimated contribution = revenue − (direct costs + processing fees + allocated overhead).
 * costs: { consumables, charcuterie, photography, processingFees, advertising, insurance, overhead }
 */
export function contributionMargin(revenue, costs) {
	const total = Object.values(costs).reduce((a, b) => a + (Number(b) || 0), 0)
	return { revenue, costs: total, contribution: revenue - total, margin: revenue ? (revenue - total) / revenue : 0, estimated: true }
}
