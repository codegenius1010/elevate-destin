import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { BusinessCta, CheckList, Faq, FormSection, NextSteps } from '../components/business.jsx'
import { Eyebrow, PageHero, SectionHead } from '../components/ui.jsx'
import { auditPage } from '../content/business-pages.js'

export default function BusinessAudit({ crumbs }) {
	return (
		<Layout section="business" stickyCta={{ href: '#audit', label: 'Request My Free Audit' }}>
			<PageHero crumbs={crumbs} eyebrow="Free growth audit" title={<>Find practical ways to <em>improve your business online.</em></>} intro="A person reviews how your business looks to a customer online, then sends you a short, private summary with a few things worth fixing. No charge, and nothing to buy.">
				<div className="actions"><BusinessCta location="audit_hero" href="#audit">Request My Free Audit</BusinessCta></div>
			</PageHero>

			<section className="section section--stone" aria-labelledby="review-title">
				<div className="wrap">
					<SectionHead id="review-title" eyebrow="What we look at" title={<>Your business, <em>through a customer's eyes.</em></>} intro="Only what's already public. We don't need logins, and we don't run anything on your systems." />
					<ul className="promises">{auditPage.reviewed.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
				</div>
			</section>

			<section className="section section--ink" aria-labelledby="get-title">
				<div className="wrap event-intro">
					<div><Eyebrow light>What you get</Eyebrow><h2 id="get-title">A short read, <em>not a sales deck.</em></h2></div>
					<div className="event-intro__body">
						<CheckList items={auditPage.get} className="tick-list" />
						<p className="audit-next">If you'd like to talk it through, we can set up a separate free consultation. If not, the suggestions are yours to use however you like.</p>
					</div>
				</div>
			</section>

			<FormSection id="audit" form="audit" eyebrow="Free growth audit" title="Request your free audit" points={['Reviewed by a person', 'Shared only with you', 'No obligation']}>
				<p>Tell us about your business and what you'd like to improve.</p>
			</FormSection>

			<Faq items={auditPage.faqs} />

			<section className="section section--paper section--tight" aria-labelledby="more-title">
				<div className="wrap"><h2 id="more-title" className="sr-only">Other ways to start</h2><NextSteps current="audit" /></div>
			</section>
		</Layout>
	)
}
