import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { BusinessCta, Faq, FormSection, NextSteps, ServiceCard } from '../components/business.jsx'
import { ButtonLink, Eyebrow, PageHero, SectionHead, TextLink, useSite } from '../components/ui.jsx'

/** A business service page (/business/automation/, /business/marketing/). Copy: src/content/business-pages.js. */
export default function BusinessService({ page, groups, articles, crumbs }) {
	const { content } = useSite()
	return (
		<Layout section="business" stickyCta={{ href: '#consultation', label: 'Free Consultation' }}>
			<PageHero crumbs={crumbs} eyebrow={page.eyebrow} title={<>{page.title[0]} <em>{page.title[1]}</em></>} intro={page.intro}>
				<div className="actions">
					<BusinessCta location="service_hero" />
					<ButtonLink href="/business/growth-audit/" variant="outline-light">Get a Free Growth Audit</ButtonLink>
				</div>
			</PageHero>

			<section className="section section--stone" aria-labelledby="story-title">
				<div className="wrap">
					<SectionHead id="story-title" eyebrow="How it works" title={<>{page.story.title[0]} <em>{page.story.title[1]}</em></>} intro={page.story.intro} />
					<ol className="timeline">{page.story.steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
				</div>
			</section>

			{groups.map((g, i) => (
				<section key={g.id} className={`section section--${i % 2 ? 'stone' : 'paper'}`} aria-labelledby={`${g.id}-title`}>
					<div className="wrap">
						<SectionHead id={`${g.id}-title`} eyebrow={g.title} title={g.outcome} intro={g.intro} />
						<div className="service-grid">{g.services.map((s) => <ServiceCard key={s.id} service={s} />)}</div>
					</div>
				</section>
			))}

			<section className="section section--ink" aria-labelledby="control-title">
				<div className="wrap">
					<SectionHead id="control-title" light eyebrow="How we work" title={<>{page.control.title[0]} <em>{page.control.title[1]}</em></>} />
					<ul className="steps">{page.control.items.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
				</div>
			</section>

			<Faq items={page.faqs} />

			<FormSection>
				<p>Tell us what's going on in your business. We'll follow up to set up a short conversation. It's free, with no obligation.</p>
			</FormSection>

			<section className="section section--stone section--tight" aria-labelledby="more-title">
				<div className="wrap more-help">
					<div>
						<Eyebrow>Other ways to start</Eyebrow>
						<h2 id="more-title" className="sr-only">Other ways to start</h2>
						<NextSteps current="consultation" />
					</div>
					{articles.length > 0 && (
						<div>
							<Eyebrow>From the {content.site.name} blog</Eyebrow>
							<ul className="article-links">{articles.map((a) => <li key={a.slug}><TextLink href={`/blog/${a.slug}/`}>{a.title}</TextLink></li>)}</ul>
						</div>
					)}
				</div>
			</section>
		</Layout>
	)
}
