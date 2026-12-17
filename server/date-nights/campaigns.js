// Campaign rules: founding couples limit, active windows. Counts come from real reservations only.
import { isActive } from './rules.js'

export function isCampaignOpen(campaign, now = Date.now()) {
	if (campaign.status !== 'live') return false
	if (campaign.startsAt && now < Date.parse(campaign.startsAt)) return false
	if (campaign.endsAt && now > Date.parse(campaign.endsAt)) return false
	return true
}

/** Confirmed (and still-active held) promotional reservations. Holds count so the limit can't be oversold. */
export function campaignUsage(store, campaignId, now = Date.now()) {
	const rs = store.listReservations().filter((r) => r.campaignId === campaignId)
	const redeemed = rs.filter((r) => ['confirmed', 'rescheduled', 'completed'].includes(r.status)).length
	const held = rs.filter((r) => r.status === 'hold' && isActive(r, now)).length
	return { redeemed, held }
}

/** Remaining promotional reservations, or null when the campaign has no limit. Never padded or estimated. */
export function campaignRemaining(store, campaign, now = Date.now()) {
	if (!campaign.limit) return null
	const { redeemed, held } = campaignUsage(store, campaign.id, now)
	return Math.max(0, campaign.limit - redeemed - held)
}

/** Returns the campaign to apply, or null. Discounts never depend on reviews or marketing consent. */
export function applicableCampaign(store, campaign, packageId, now = Date.now()) {
	if (!campaign || campaign.package !== packageId || !isCampaignOpen(campaign, now)) return null
	return campaignRemaining(store, campaign, now) > 0 ? campaign : null
}
