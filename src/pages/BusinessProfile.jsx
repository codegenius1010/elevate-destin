import React from 'react'
import { ExternalLink, MapPin, Phone, Mail } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { Breadcrumbs, Eyebrow, SectionHead, useSite } from '../components/ui.jsx'
import { ShareButton } from '../components/ShareButton.jsx'
import { CheckList } from '../components/business.jsx'
import { ButtonLink } from '../components/ui.jsx'
import { categoryLabel, formatDate } from '../content/queries.js'
import { EVENTS } from '../lib/analytics.js'

/** Template for a published Local Spotlight profile (/local-spotlight/<slug>/). */
export default function BusinessProfile({ b, episodes, related = [], crumbs }) {
	const { content } = useSite()
	const { site } = content
	const fix = site.contactEmail ? `mailto:${site.contactEmail}?subject=${encodeURIComponent(`Correction: ${b.name}`)}` : site.instagram.dmUrl
	return (
		<Layout>
			<section className={`event-hero${b.cover ? '' : ' event-hero--type'}`} aria-labelledby="page-title">
				{b.cover ? <img className="event-hero__media" src={b.cover} alt="" fetchPriority="high" /> : <div className="event-hero__glow" aria-hidden="true" />}
				<div className="event-hero__shade" aria-hidden="true" />
				<div className="wrap event-hero__content">
					<Breadcrumbs items={crumbs} />
					<Eyebrow light>{categoryLabel(content, b.category)} · {b.city}</Eyebrow>
					{b.logo && <img className="biz-logo" src={b.logo} alt="" width="120" height="120" />}
					<h1 id="page-title">{b.name}</h1>
					<p className="event-hero__tagline">{b.description}</p>
					{b.sponsored && <p className="badge badge--outline">Sponsored placement: {b.name} paid to be featured.</p>}
				</div>
			</section>

			<section className="section section--paper" aria-labelledby="story-title">
				<div className="wrap episode-layout">
					<div className="episode-main">
						<h2 id="story-title">The story</h2>
						{b.story.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
						{b.offerings?.length > 0 && <><h2 className="h3-size">What they offer</h2><CheckList items={b.offerings} className="tick-list" /></>}
						{b.owner?.name && (
							<div className="owner">
								{b.owner.photo && <img src={b.owner.photo} alt={b.owner.name} loading="lazy" width="160" height="160" />}
								<div><h3>{b.owner.name}</h3>{b.owner.bio && <p>{b.owner.bio}</p>}</div>
							</div>
						)}
						{b.photos?.length > 0 && <ul className="photo-row">{b.photos.map((p) => <li key={p.src}><img src={p.src} alt={p.alt} loading="lazy" />{p.credit && <span>Photo: {p.credit}</span>}</li>)}</ul>}
					</div>
					<aside className="episode-aside">
						<h2 className="h3-size">Visit {b.name}</h2>
						<ul className="link-list">
							{!b.address && b.serviceArea && <li><MapPin size={16} aria-hidden="true" /> Serves {b.serviceArea}</li>}
							{b.address && <li><MapPin size={16} aria-hidden="true" /> {b.address}, {b.city}, FL</li>}
							{b.phone && <li><Phone size={16} aria-hidden="true" /> <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a></li>}
							{b.email && <li><Mail size={16} aria-hidden="true" /> <a href={`mailto:${b.email}`}>{b.email}</a></li>}
							{b.website && <li><a href={b.website} target="_blank" rel="noopener noreferrer" data-track={EVENTS.PROFILE_LINK} data-track-kind="website">Website <ExternalLink size={14} aria-hidden="true" /></a></li>}
							{b.socials?.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} <ExternalLink size={14} aria-hidden="true" /></a></li>)}
						</ul>
						{b.clips?.length > 0 && <><h3>Short clips</h3><ul className="link-list">{b.clips.map((c) => <li key={c.url}><a href={c.url} target="_blank" rel="noopener noreferrer">{c.title} <ExternalLink size={14} aria-hidden="true" /></a></li>)}</ul></>}
						<ShareButton title={b.name} kind="business_profile" />
						<p className="fine-print">{b.lastVerified && <>Details checked {formatDate(b.lastVerified, 'short')}. </>}See a mistake? <a href={fix}>Tell us and we'll fix it</a>.</p>
					</aside>
				</div>
			</section>

			{episodes.length > 0 && (
				<section className="section section--stone" aria-labelledby="eps-title">
					<div className="wrap">
						<SectionHead id="eps-title" eyebrow={content.podcast.name} title="Watch the interview" />
						<ul className="guest-list">{episodes.map((e) => <li key={e.slug}><a href={`/podcast/${e.slug}/`}><strong>Ep. {e.number}: {e.title}</strong><span>{e.guest.name}</span></a></li>)}</ul>
					</div>
				</section>
			)}
			{related.length > 0 && (
				<section className="section section--stone section--tight" aria-labelledby="related-title">
					<div className="wrap"><SectionHead id="related-title" eyebrow="Local Spotlight" title="More local businesses" /><ul className="guest-list">{related.map((r) => <li key={r.slug}><a href={`/local-spotlight/${r.slug}/`}><strong>{r.name}</strong><span>{categoryLabel(content, r.category)} · {r.city}</span></a></li>)}</ul></div>
				</section>
			)}
			<section className="section section--paper section--tight">
				<div className="wrap split-cta"><p className="h3-size">Have a local story of your own?</p><ButtonLink href="/podcast/become-a-guest/" variant="ink">Apply to Be a Guest</ButtonLink></div>
			</section>
			<p className="wrap fine-print editorial-line">{b.sponsored ? 'This is a paid, sponsored placement.' : 'This is an editorial feature. Elevate Destin was not paid to publish it.'}</p>
		</Layout>
	)
}
