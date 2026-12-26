import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { BusinessCta, CheckList, Faq, FormSection, NextSteps, ServiceCard } from '../components/business.jsx'
import { ButtonLink, PageHero, SectionHead } from '../components/ui.jsx'
import { priceOf, websitePlans } from '../content/catalog.js'
import { websitesPage } from '../content/business-pages.js'
import { EVENTS } from '../lib/analytics.js'

function PlanCard({ plan, price }) {
	const pick = () => {
		// Choose the plan in the form below, then let the link scroll there.
		const option = document.querySelector(`#request input[name="plan"][value="${plan.id}"]`)
		option?.click()
	}
	return (
		<article className={`plan-card${plan.recommended ? ' plan-card--pick' : ''}`} aria-labelledby={`${plan.id}-title`}>
			{plan.recommended && <p className="badge badge--coral">Recommended for most</p>}
			<h3 id={`${plan.id}-title`}>{plan.name}</h3>
			<p className="plan-card__for">{plan.tagline}</p>
			{price
				? <p className="plan-card__price"><strong>${price.monthly}</strong> a month{price.setup === 0 && <span>$0 standard setup</span>}</p>
				: <p className="plan-card__price"><strong>Request a quote</strong><span>We confirm the price before you commit.</span></p>}
			<CheckList items={plan.scope} className="tick-list" />
			<ButtonLink href="#request" variant={plan.recommended ? 'primary' : 'outline'} onClick={pick} data-track={EVENTS.BUSINESS_CTA} data-track-location="plan_card" data-track-plan={plan.id}>Request {plan.name}</ButtonLink>
		</article>
	)
}

export default function BusinessWebsites({ services, catalog, crumbs }) {
	const priced = Boolean(catalog) && websitePlans.every((p) => priceOf(catalog, p.id))
	const noSetup = priced && websitePlans.every((p) => priceOf(catalog, p.id).setup === 0)
	const lowest = priced ? Math.min(...websitePlans.map((p) => priceOf(catalog, p.id).monthly)) : null
	return (
		<Layout section="business" stickyCta={{ href: '#request', label: 'Request Your Website' }}>
			{catalog?.draft && <p className="draft-banner" role="note">Draft prices for review. They aren't approved, and never appear on the live site.</p>}
			<PageHero
				crumbs={crumbs} eyebrow="Websites for local business"
				title={noSetup ? <>A professional website. <em>No upfront development fee.</em></> : <>A professional website, <em>built and looked after for you.</em></>}
				intro={`A mobile-friendly website with hosting and ongoing standard maintenance${lowest ? `, starting at $${lowest} a month` : ''}. Made for businesses in Destin, 30A and across the Emerald Coast.`}
			>
				<div className="actions">
					<BusinessCta location="websites_hero" href="#request">Request Your Website</BusinessCta>
					<ButtonLink href="#plans" variant="outline-light">Compare Plans</ButtonLink>
				</div>
			</PageHero>

			<section className="section section--stone" id="plans" aria-labelledby="plans-title">
				<div className="wrap">
					<SectionHead id="plans-title" eyebrow="Two simple plans" title={<>Pick the size <em>that fits.</em></>} intro="Both include hosting and standard maintenance, so there's one place to go when something needs to change." />
					<div className="plans">{websitePlans.map((p) => <PlanCard key={p.id} plan={p} price={priceOf(catalog, p.id)} />)}</div>
					<p className="fine-print">Online stores, custom features, extra pages, domain registration and other companies' fees are separate and quoted first. The full scope, update limits and cancellation terms are confirmed in writing before you commit.</p>
				</div>
			</section>

			<section className="section section--ink" aria-labelledby="how-title">
				<div className="wrap">
					<SectionHead id="how-title" light eyebrow="How it works" title={<>You approve it <em>before anyone sees it.</em></>} />
					<ol className="steps">{websitesPage.steps.map(([t, d], i) => <li key={t}><span className="steps__num">0{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
				</div>
			</section>

			<section className="section section--paper" aria-labelledby="included-title">
				<div className="wrap">
					<SectionHead id="included-title" eyebrow="What you get" title={<>Built to be used, <em>not just looked at.</em></>} />
					<div className="service-grid">{services.map((s) => <ServiceCard key={s.id} service={s} />)}</div>
				</div>
			</section>

			<Faq items={websitesPage.faqs} />

			<FormSection id="request" form="website" eyebrow="Request a website" title="Tell us what you need" points={['No payment needed to ask', 'A clear written scope before you commit', "An honest answer if a website isn't what you need first"]}>
				<p>It takes about a minute. We'll follow up to confirm the details and answer your questions.</p>
			</FormSection>

			<section className="section section--stone section--tight" aria-labelledby="more-title">
				<div className="wrap"><h2 id="more-title" className="sr-only">Other ways to start</h2><NextSteps current="websites" /></div>
			</section>
		</Layout>
	)
}
