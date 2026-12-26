// Turns published records from the store into the shapes the website's pages use.
const PATHS = { business_profile: '/local-spotlight/', podcast_episode: '/podcast/', article: '/blog/' }
export const contentPath = (rec) => `${PATHS[rec.type]}${rec.slug}/`
const byRole = (c, role) => c.assets.filter((a) => a.role === role)

export function toBusiness(c) {
	const f = c.public_fields
	return {
		slug: c.slug, status: 'published', name: c.title, category: f.category, city: f.city, serviceArea: f.service_area ?? null,
		logo: byRole(c, 'logo')[0]?.url ?? null, cover: byRole(c, 'cover')[0]?.url ?? null,
		owner: f.owner ? { ...f.owner, photo: byRole(c, 'owner_photo')[0]?.url ?? null } : null,
		description: f.summary, story: f.story ?? [], offerings: f.offerings ?? [],
		address: f.address ?? null, website: f.website ?? null, phone: f.phone ?? null, email: f.email ?? null,
		socials: f.socials ?? [], clips: f.clips ?? [], episodes: f.episode_slugs ?? [],
		photos: byRole(c, 'photo').map((a) => ({ src: a.url, alt: a.alt, credit: a.credit })),
		sponsored: f.sponsored, lastVerified: f.last_verified,
	}
}

export function toEpisode(c) {
	const f = c.public_fields
	return {
		slug: c.slug, status: 'published', number: f.number, title: c.title, publishedAt: f.published_on, city: f.city ?? null,
		cover: byRole(c, 'cover')[0]?.url ?? null,
		guest: { ...f.guest, photo: byRole(c, 'guest_photo')[0]?.url ?? null },
		business: f.business ? { name: f.business.name, category: f.business.category, website: f.business.website, profile: f.business.profile_slug } : null,
		video: f.youtube_id ? { provider: 'youtube', id: f.youtube_id } : null, audioUrl: f.audio_url ?? null, durationMinutes: f.duration_minutes ?? null,
		summary: f.summary, takeaways: f.takeaways ?? [], chapters: f.chapters ?? [], transcript: f.transcript ?? null, clips: f.clips ?? [], socials: f.socials ?? [], sponsored: f.sponsored,
	}
}

/** An article becomes a normal blog post file, so the blog's own quality checks apply to it. */
export function toMarkdown(c) {
	const f = c.public_fields
	const q = JSON.stringify
	return `---
title: ${q(c.title)}
seoTitle: ${q(f.seo_title)}
description: ${q(f.description)}
date: ${f.written_on}
updated: ${f.written_on}
status: published
cluster: ${f.cluster}
cta: ${f.cluster}
primaryKeyword: ${q(f.primary_keyword)}
sources:
${f.sources.map((s) => `  - ${s}`).join('\n')}
factCheckedAt: ${f.fact_checked_on}
---

${f.body_markdown.trim()}
`
}

export function siteEntries(records) {
	const live = (type) => records.filter((r) => r.type === type && r.published).map((r) => r.published)
	return { businesses: live('business_profile').map(toBusiness), episodes: live('podcast_episode').map(toEpisode), articles: live('article') }
}

/** Public list of what's live, for Elevate OS to compare with its own records. IDs, revisions and URLs only. */
export const publicationState = (records, { siteUrl, generatedAt }) => ({
	schema_version: '1',
	generated_at: generatedAt,
	items: records.filter((r) => r.published || r.removed_revision).map((r) => ({ content_id: r.content_id, type: r.type, state: r.published ? 'published' : 'unpublished', revision: r.published?.revision ?? r.removed_revision, canonical_url: r.published ? `${siteUrl}${contentPath(r)}` : null })),
})
