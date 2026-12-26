import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { BusinessCta, CategoryCard, Faq, FormSection } from '../components/business.jsx'
import { ButtonLink, Eyebrow, PageHero, PersonCard, SectionHead, useSite } from '../components/ui.jsx'
import { websitePricing } from '../content/catalog.js'
import { businessFaqs } from '../content/business-pages.js'
import { groupServices } from '../content/services.js'
import { businessLead } from '../content/site.js'

const STEPS = [
	['Free discovery', "We start by listening: your business, your customers, and what's working (and what isn't)."],
	['Clear recommendations', 'You get a plain-English plan, focused on what will make the biggest difference first.'],
	['Built and supported', 'If we are a good fit, we build it, run it, or help your team do it, and stay available afterward.'],
]

const PROMISES = [
	['You own your accounts.', 'Your website, Google profile and social pages stay yours.'],
	['You approve what represents you.', 'We agree on what needs your sign-off before anything goes out.'],
	['We start with what matters most.', "You don't have to buy everything."],
	["We're straight with you.", "If you don't need something, we'll say so."],
]

export default function Business({ services, crumbs }) {
	const { site, podcast, catalog } = useSite().content
	const pricing = websitePricing(catalog)
	const groups = groupServices(services)
	return (
		<Layout section="business" stickyCta={{ href: '#consultation', label: 'Free Consultation' }}>
			<PageHero crumbs={crumbs} eyebrow={site.businessBrand} title={<>More customers. Less work. <em>Smarter growth.</em></>} intro="We help Emerald Coast businesses grow with modern marketing, intelligent automation and technology that works for you around the clock.">
				<div className="actions">
					<BusinessCta location="hero" />
					<ButtonLink href="#services" variant="outline-light">Explore Services</ButtonLink>
				</div>
				<p className="hero-note">Free, with no obligation. Destin · 30A · Emerald Coast</p>
			</PageHero>

			<section className="section section--stone section--tight" aria-labelledby="problems-title">
				<div className="wrap">
					<SectionHead id="problems-title" eyebrow="Sound familiar?" title={<>Start with <em>what's costing you.</em></>} />
					<ul className="problems">
						{groups.flatMap((g) => g.problems.map((p) => <li key={p}><a href={`#${g.id}`}><span>“{p}”</span><ArrowRight size={18} aria-hidden="true" /></a></li>))}
					</ul>
				</div>
			</section>

			<section className="section section--paper" id="services" aria-labelledby="services-title">
				<div className="wrap">
					<SectionHead id="services-title" eyebrow="What we do" title={<>Practical help, <em>built for local.</em></>} intro="Pick one thing or put it all together. Everything is built around how Emerald Coast customers actually find, choose, and pay for local businesses." />
					<div className="category-grid">{groups.map((g) => <CategoryCard key={g.id} group={g} />)}</div>
					<div className="cta-row"><p className="h3-size">Not sure where to start?</p><BusinessCta location="after_services" /></div>
				</div>
			</section>

			<section className="section section--ink" aria-labelledby="offers-title">
				<div className="wrap">
					<SectionHead id="offers-title" light eyebrow="Two easy first steps" title={<>Start small. <em>See how we work.</em></>} />
					<div className="offers">
						<article><h3>A website, looked after for you</h3><p>One page or five, with hosting and standard maintenance included. You approve it before it goes live.{pricing && ` Starting at $${pricing.from} a month${pricing.noSetup ? ', with no setup fee for the standard scope' : ''}.`}</p><ButtonLink href="/business/websites/">Request a Website</ButtonLink></article>
						<article><h3>A free growth audit</h3><p>A person reviews how you look online and sends you a short, private list of practical suggestions.</p><ButtonLink href="/business/growth-audit/" variant="outline-light">Request a Free Growth Audit</ButtonLink></article>
					</div>
				</div>
			</section>

			<section className="section section--paper" id="how-it-works" aria-labelledby="how-title">
				<div className="wrap">
					<SectionHead id="how-title" eyebrow="How it works" title={<>No jargon. <em>No pressure.</em></>} />
					<ol className="steps steps--light">{STEPS.map(([t, d], i) => <li key={t}><span className="steps__num">0{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
				</div>
			</section>

			<section className="section section--stone" id="founder" aria-labelledby="founder-title">
				<div className="wrap">
					<Eyebrow>Meet the founder</Eyebrow>
					<h2 id="founder-title">Enterprise expertise. <em>Local commitment.</em></h2>
					<div className="hosts"><PersonCard person={businessLead} /></div>
					<div className="actions"><BusinessCta location="after_founder" variant="ink">Talk With Aaron</BusinessCta></div>
				</div>
			</section>

			<section className="section section--paper" aria-labelledby="promise-title">
				<div className="wrap">
					<SectionHead id="promise-title" eyebrow="Our promise" title={<>Clear work. <em>Your accounts.</em></>} />
					<ul className="promises">{PROMISES.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
					<p className="editorial-note"><strong>About the podcast:</strong> {podcast.name} and Local Spotlight are editorial and always free. You never need to buy a service to be featured, and being featured never obligates you to buy anything.</p>
				</div>
			</section>

			<Faq items={businessFaqs} />

			<FormSection>
				<p>Tell us a little about your business and what you'd like to improve. We'll follow up to set up a conversation. It's free, with no obligation.</p>
			</FormSection>
		</Layout>
	)
}
