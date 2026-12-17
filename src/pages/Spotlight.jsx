import React from 'react'
import { Store } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { ButtonLink, PageHero, SectionHead, useSite } from '../components/ui.jsx'
import { categoryLabel } from '../content/queries.js'

export function BusinessCard({ b }) {
	const { content } = useSite()
	return (
		<article className="biz-card">
			<a href={`/local-spotlight/${b.slug}/`}>
				{b.cover && <img src={b.cover} alt="" loading="lazy" width="800" height="600" />}
				<div className="biz-card__body">
					<p className="biz-card__cat">{categoryLabel(content, b.category)} · {b.city}{b.sponsored && <span className="badge badge--outline">Sponsored</span>}</p>
					<h3>{b.name}</h3>
					<p>{b.description}</p>
				</div>
			</a>
		</article>
	)
}

export default function Spotlight({ businesses, crumbs }) {
	const { content } = useSite()
	// Only categories that actually have published profiles are shown. No empty category pages.
	const used = content.spotlightCategories.filter((c) => businesses.some((b) => b.category === c.id))
	const featured = businesses.filter((b) => b.featured)
	const rest = businesses.filter((b) => !b.featured)
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow="Elevate Media · Local Spotlight" title={<>Emerald Coast businesses, <em>and the people behind them.</em></>} intro="Editorial features on the local business owners and entrepreneurs who give Destin, 30A, and the Emerald Coast their character." />

			{businesses.length > 0 ? (
				<section className="section section--paper" aria-labelledby="profiles-title">
					<div className="wrap">
						<SectionHead id="profiles-title" eyebrow="Featured" title="In the spotlight" intro={used.length > 1 ? `Featuring ${used.map((c) => c.label.toLowerCase()).join(', ')}.` : undefined} />
						<ul className="card-grid">{[...featured, ...rest].map((b) => <li key={b.slug}><BusinessCard b={b} /></li>)}</ul>
						<p className="fine-print">Spotlights are editorial unless marked "Sponsored." Sponsored placements are paid and always labeled.</p>
					</div>
				</section>
			) : (
				<section className="section section--paper" aria-labelledby="soon-title">
					<div className="wrap">
						<div className="invite-panel">
							<Store size={34} strokeWidth={1.4} aria-hidden="true" />
							<div>
								<h2 id="soon-title" className="h3-size">Our first spotlights are on the way.</h2>
								<p>We're sitting down with local owners now. Each spotlight tells the story of a real Emerald Coast business: how it started, who runs it, and what makes it worth knowing about. Featured stories are free and editorial; we never charge to be featured.</p>
							</div>
							<ButtonLink href="/podcast/become-a-guest/" variant="ink">Get your business featured</ButtonLink>
						</div>
						<div className="spotlight-cats">
							<h2 className="h3-size">Who we're featuring</h2>
							<p>Restaurants and dining, health and wellness, fitness, beauty and lifestyle, shopping, entertainment, coastal experiences, professional services, and real estate and home services, from Destin and Miramar Beach to Santa Rosa Beach, 30A, Fort Walton Beach, and Niceville.</p>
						</div>
					</div>
				</section>
			)}
		</Layout>
	)
}
