import React from 'react'
import { Store } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { FilterableList } from '../components/FilterableList.jsx'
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
	// Neutral A to Z order. Paid placements are never mixed in: they have their own labeled section.
	const byName = (a, b) => a.name.localeCompare(b.name)
	const editorial = businesses.filter((b) => !b.sponsored).sort(byName)
	const sponsored = businesses.filter((b) => b.sponsored).sort(byName)
	const items = (list) => list.map((b) => ({ key: b.slug, category: b.category, city: b.city, text: [b.name, b.description, b.city, b.serviceArea, b.owner?.name, categoryLabel(content, b.category), ...(b.offerings ?? [])].join(' '), node: <BusinessCard b={b} /> }))
	const list = { noun: { one: 'business', many: 'businesses' }, categoryLabel: (id) => categoryLabel(content, id) }
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow="Elevate Media · Local Spotlight" title={<>Emerald Coast businesses, <em>and the people behind them.</em></>} intro="Editorial features on the local business owners and entrepreneurs who give Destin, 30A, and the Emerald Coast their character." />

			{businesses.length > 0 ? (
				<section className="section section--paper" aria-labelledby="profiles-title">
					<div className="wrap">
						<SectionHead id="profiles-title" eyebrow="Featured" title="In the spotlight" intro={used.length > 1 ? `Featuring ${used.map((c) => c.label.toLowerCase()).join(', ')}.` : undefined} />
						{editorial.length > 0 && <FilterableList {...list} items={items(editorial)} />}
						{sponsored.length > 0 && <div className="sponsored-list"><h2 className="h3-size">Sponsored listings</h2><FilterableList {...list} items={items(sponsored)} /></div>}
						<div className="cta-row"><p className="h3-size">Know a local owner with a great story?</p><ButtonLink href="/podcast/become-a-guest/" variant="ink">Get Featured, Free</ButtonLink></div>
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
