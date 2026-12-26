// Decides which catalog prices may be shown. Runs at build time only (vite.config.js), so prices that
// aren't approved never reach the website's files.
/**
 * Returns { version, draft, prices: { planId: { monthly, setup, from } } } or null when nothing may be shown.
 * `showDraft` is for local review and previews; it's ignored for production builds.
 */
export function publicCatalog(catalog, { now = Date.now(), showDraft = false, production = false } = {}) {
	const approved = catalog?.status === 'approved' && Boolean(catalog.authorization_ref) && Date.parse(catalog.effective_at) <= now
	const draft = !approved && showDraft && !production
	if (!approved && !draft) return null
	const plans = catalog.plans.filter((p) => p.active && p.public)
	return { version: catalog.catalog_version, draft, prices: Object.fromEntries(plans.map(({ id, monthly, setup, from }) => [id, { monthly, setup, from }])) }
}
