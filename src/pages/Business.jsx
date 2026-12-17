import React from 'react'
import { Check, Clapperboard, CreditCard, MapPin, Monitor, Server, Sparkles } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { Badge, ButtonLink, Eyebrow, PageHero, SectionHead, useSite } from '../components/ui.jsx'
import { InquiryForm } from '../components/InquiryForm.jsx'

const ICONS = { monitor: Monitor, 'credit-card': CreditCard, clapperboard: Clapperboard, 'map-pin': MapPin, sparkles: Sparkles, server: Server }

/** Reusable service card; dedicated service pages can reuse it via `service.page`. */
export function ServiceCard({ service }) {
	const Icon = ICONS[service.icon] ?? Sparkles
	return (
		<article className="service-card" id={service.id}>
			<div className="service-card__head">
				<Icon size={28} strokeWidth={1.5} aria-hidden="true" />
				{service.status === 'coming-soon' && <Badge tone="lilac">Launching soon</Badge>}
			</div>
			<h3>{service.title}</h3>
			<p>{service.summary}</p>
			<ul>{service.points.map((p) => <li key={p}><Check size={16} aria-hidden="true" />{p}</li>)}</ul>
			{service.note && <p className="service-card__note">{service.note}</p>}
			{service.page && <a className="text-link" href={service.page}><span>Learn more</span></a>}
		</article>
	)
}

const STEPS = [
	['A real conversation', "We start by listening: your business, your customers, and what's working (and what isn't)."],
	['A clear plan', 'You get straightforward recommendations, focused on what will make the biggest difference first.'],
	['Hands-on help', 'If we are a good fit, we build it, run it, or help your team do it, and keep you in the loop throughout.'],
]

export default function Business({ services, crumbs }) {
	const { content } = useSite()
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow="Elevate Business" title={<>Helping Emerald Coast <em>businesses grow.</em></>} intro="Websites, marketing, local search, payments, and automation for local businesses in Destin, 30A, and across Northwest Florida, from a team that's part of the community it serves.">
				<div className="actions"><ButtonLink href="#consultation">Request a Free Business Growth Consultation</ButtonLink></div>
			</PageHero>

			<section className="section section--paper" aria-labelledby="services-title">
				<div className="wrap">
					<SectionHead id="services-title" eyebrow="What we do" title={<>Practical help, <em>built for local.</em></>} intro="Pick one thing or put it all together. Everything is built around how Emerald Coast customers actually find, choose, and pay for local businesses." />
					<div className="service-grid">{services.map((s) => <ServiceCard key={s.id} service={s} />)}</div>
				</div>
			</section>

			<section className="section section--ink" aria-labelledby="how-title">
				<div className="wrap">
					<SectionHead id="how-title" light eyebrow="How it works" title={<>No jargon. <em>No pressure.</em></>} />
					<ol className="steps">{STEPS.map(([t, d], i) => <li key={t}><span className="steps__num">0{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
				</div>
			</section>

			<section className="section section--stone" aria-labelledby="why-title">
				<div className="wrap event-intro">
					<div>
						<Eyebrow>Why Elevate</Eyebrow>
						<h2 id="why-title">Community first, <em>always.</em></h2>
					</div>
					<div className="event-intro__body">
						<p>Elevate Destin started as a way to bring people together. Elevate Business grew out of the same idea: local businesses do better when they're connected, visible, and easy to buy from.</p>
						<p>Our podcast and Local Spotlight features are editorial and always free. Working with Elevate Business is never a requirement to be featured, and being featured never obligates you to buy anything.</p>
					</div>
				</div>
			</section>

			<section className="section section--paper" id="consultation" aria-labelledby="consult-title">
				<div className="wrap form-layout">
					<aside className="form-aside">
						<Eyebrow>Free consultation</Eyebrow>
						<h2 id="consult-title" className="h3-size">Request a Free Business Growth Consultation</h2>
						<p>Tell us a little about your business and what you'd like to improve. We'll follow up to set up a conversation. It's free, with no obligation.</p>
						<p className="fine-print">We use your details only to respond to your request. See our <a href="/privacy/">Privacy page</a>.</p>
					</aside>
					<div className="form-card"><InquiryForm {...content.forms.consultation} /></div>
				</div>
			</section>
		</Layout>
	)
}
