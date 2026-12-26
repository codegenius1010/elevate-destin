import React, { useId, useState } from 'react'
import { ArrowRight, Check, Clapperboard, ClipboardCheck, CreditCard, MapPin, Monitor, Plus, Receipt, Server, Sparkles, UserCheck, Users } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { ButtonLink, Eyebrow, PageHero, PersonCard, SectionHead, useSite } from '../components/ui.jsx'
import { InquiryForm } from '../components/InquiryForm.jsx'
import { groupServices } from '../content/services.js'
import { businessLead } from '../content/site.js'

const ICONS = { monitor: Monitor, 'credit-card': CreditCard, clapperboard: Clapperboard, 'map-pin': MapPin, sparkles: Sparkles, server: Server, 'clipboard-check': ClipboardCheck, 'user-check': UserCheck, receipt: Receipt, users: Users }

const CheckList = ({ items, id }) => <ul id={id}>{items.map((p) => <li key={p}><Check size={16} aria-hidden="true" />{p}</li>)}</ul>

/** Reusable service card; dedicated service pages can reuse it via `service.page`. */
export function ServiceCard({ service }) {
	const Icon = ICONS[service.icon] ?? Sparkles
	const [open, setOpen] = useState(false) // phones only; larger screens always show both lists
	const getsId = useId()
	return (
		<article className="service-card" id={service.id}>
			<div className="service-card__head"><Icon size={28} strokeWidth={1.5} aria-hidden="true" /></div>
			<h4>{service.title}</h4>
			<p>{service.summary}</p>
			<div className="service-card__why">
				<p className="service-card__label">Why it helps</p>
				<CheckList items={service.benefits} />
			</div>
			<div className={`service-card__gets${open ? ' is-open' : ''}`}>
				<p className="service-card__label">What you get</p>
				<button type="button" className="service-card__toggle" aria-expanded={open} aria-controls={getsId} onClick={() => setOpen((o) => !o)}>
					<span>What you get<span className="sr-only"> with {service.title}</span></span><Plus size={20} aria-hidden="true" />
				</button>
				<CheckList items={service.gets} id={getsId} />
			</div>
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

const PROMISES = [
	['You own your accounts.', 'Your website, Google profile and social pages stay yours.'],
	['You approve what represents you.', 'We agree on what needs your sign-off before anything goes out.'],
	['We start with what matters most.', "You don't have to buy everything."],
	["We're straight with you.", "If you don't need something, we'll say so."],
]

const FAQS = [
	['Do I have to buy a package?', 'No. You can start with one service and add more if it makes sense.'],
	['Which service should I start with?', "We'll help you decide in the free consultation. We usually look first for where leads or time are being lost."],
	['Can you work with my current website and tools?', "Often, yes. Tell us what you use now, and we'll let you know what can stay."],
	['Will automated messages sound like a robot?', "They're written in your voice, and you approve them before they go live. Your team can step into a conversation whenever a customer needs a person."],
	['Do you guarantee Google rankings or a set number of leads?', "No. Nobody controls Google's results. We'll tell you what work we're doing and show you what changed."],
	['Do I need to hire you to be on the podcast or in Local Spotlight?', 'No. Those features are editorial and always free.'],
]

export default function Business({ services, crumbs }) {
	const { content } = useSite()
	const groups = groupServices(services)
	return (
		<Layout stickyCta={{ href: '#consultation', label: 'Free Consultation' }}>
			<PageHero crumbs={crumbs} eyebrow="Elevate Business" title={<>Helping Emerald Coast <em>businesses grow.</em></>} intro="We help local businesses in Destin, 30A, and across Northwest Florida get found, follow up with every lead, and spend less time on busywork. You're working with a team that's part of the community it serves.">
				<div className="actions"><ButtonLink href="#consultation">Request a Free Business Growth Consultation</ButtonLink></div>
			</PageHero>

			<section className="section section--stone section--tight" aria-labelledby="problems-title">
				<div className="wrap">
					<SectionHead id="problems-title" eyebrow="Sound familiar?" title={<>Start with <em>what's costing you.</em></>} />
					<ul className="problems">
						{groups.flatMap((g) => g.problems.map((p) => <li key={p}><a href={`#${g.id}`}><span>“{p}”</span><ArrowRight size={18} aria-hidden="true" /></a></li>))}
					</ul>
				</div>
			</section>

			<section className="section section--paper" aria-labelledby="services-title">
				<div className="wrap">
					<SectionHead id="services-title" eyebrow="What we do" title={<>Practical help, <em>built for local.</em></>} intro="Pick one thing or put it all together. Everything is built around how Emerald Coast customers actually find, choose, and pay for local businesses." />
					{groups.map((g) => (
						<section key={g.id} className="service-group" id={g.id} aria-labelledby={`${g.id}-title`}>
							<div className="service-group__head"><h3 id={`${g.id}-title`}>{g.title}</h3><p>{g.intro}</p></div>
							<div className="service-grid">{g.services.map((s) => <ServiceCard key={s.id} service={s} />)}</div>
						</section>
					))}
				</div>
			</section>

			<section className="section section--ink" aria-labelledby="how-title">
				<div className="wrap">
					<SectionHead id="how-title" light eyebrow="How it works" title={<>No jargon. <em>No pressure.</em></>} />
					<ol className="steps">{STEPS.map(([t, d], i) => <li key={t}><span className="steps__num">0{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
				</div>
			</section>

			<section className="section section--paper" aria-labelledby="promise-title">
				<div className="wrap">
					<SectionHead id="promise-title" eyebrow="Our promise" title={<>Clear work. <em>Your accounts.</em></>} />
					<ul className="promises">{PROMISES.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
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

			<section className="section section--paper" aria-labelledby="lead-title">
				<div className="wrap">
					<Eyebrow>Who's behind it</Eyebrow>
					<h2 id="lead-title">Meet <em>Aaron.</em></h2>
					<div className="hosts"><PersonCard person={businessLead} /></div>
				</div>
			</section>

			<section className="section section--stone" aria-labelledby="faq-title">
				<div className="wrap faq">
					<div><Eyebrow>Good to know</Eyebrow><h2 id="faq-title">Questions, <em>answered.</em></h2></div>
					<div className="faq__list">{FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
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
