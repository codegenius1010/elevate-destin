// Building blocks shared by the business pages.
import React, { useId, useState } from 'react'
import { ArrowRight, BarChart3, Check, Clapperboard, ClipboardCheck, CreditCard, MapPin, Monitor, PhoneCall, Plus, Receipt, Server, Sparkles, UserCheck, Users } from 'lucide-react'
import { InquiryForm } from './InquiryForm.jsx'
import { ButtonLink, Eyebrow, TextLink, useSite } from './ui.jsx'
import { EVENTS } from '../lib/analytics.js'

const ICONS = { monitor: Monitor, 'credit-card': CreditCard, clapperboard: Clapperboard, 'map-pin': MapPin, sparkles: Sparkles, server: Server, 'clipboard-check': ClipboardCheck, 'user-check': UserCheck, receipt: Receipt, users: Users, phone: PhoneCall, chart: BarChart3 }

export const CheckList = ({ items, id, className }) => <ul id={id} className={className}>{items.map((p) => <li key={p}><Check size={16} aria-hidden="true" />{p}</li>)}</ul>

/** A call to action on the business pages, tracked by position. */
export const BusinessCta = ({ location, children = 'Book a Free Growth Consultation', href = '#consultation', ...rest }) => <ButtonLink href={href} data-track={EVENTS.BUSINESS_CTA} data-track-location={location} {...rest}>{children}</ButtonLink>

/** One category on /business/: the outcome, what's in it, and one next step. */
export function CategoryCard({ group }) {
	const Icon = ICONS[group.icon] ?? Sparkles
	const names = group.services.map((s) => s.title)
	return (
		<article className="category-card" id={group.id}>
			<Icon size={30} strokeWidth={1.5} aria-hidden="true" />
			<p className="category-card__name">{group.title}</p>
			<h3>{group.outcome}</h3>
			<p>{group.intro}</p>
			{names.length > 1 && <CheckList items={names} />}
			{group.services.map((s) => s.note && !group.page && <p key={s.id} className="service-card__note">{s.note}</p>)}
			<TextLink href={group.page ? `${group.page}${group.page === '/business/websites/' ? '' : `#${group.services[0].id}`}` : '#consultation'}>{group.page ? <>See how it works<span className="sr-only">: {group.title}</span></> : 'Request a free review'}</TextLink>
		</article>
	)
}

export function ServiceCard({ service }) {
	const Icon = ICONS[service.icon] ?? Sparkles
	const [open, setOpen] = useState(false) // phones only; larger screens always show both lists
	const getsId = useId()
	return (
		<article className="service-card" id={service.id}>
			<div className="service-card__head"><Icon size={28} strokeWidth={1.5} aria-hidden="true" /></div>
			<h3>{service.title}</h3>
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
		</article>
	)
}

export function Faq({ items, title = <>Questions, <em>answered.</em></>, tone = 'stone' }) {
	return (
		<section className={`section section--${tone}`} aria-labelledby="faq-title">
			<div className="wrap faq">
				<div><Eyebrow>Good to know</Eyebrow><h2 id="faq-title">{title}</h2></div>
				<div className="faq__list">{items.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
			</div>
		</section>
	)
}

/** The closing form. `id` is the anchor that the page's buttons and sticky button point to. */
export function FormSection({ id = 'consultation', form = 'consultation', eyebrow = 'Free consultation', title = 'Book a Free Growth Consultation', children, points }) {
	const { content } = useSite()
	return (
		<section className="section section--paper" id={id} aria-labelledby={`${id}-title`}>
			<div className="wrap form-layout">
				<aside className="form-aside">
					<Eyebrow>{eyebrow}</Eyebrow>
					<h2 id={`${id}-title`} className="h3-size">{title}</h2>
					{children}
					{points && <CheckList items={points} className="tick-list" />}
					<p className="fine-print">We use your details only to respond to your request. See our <a href="/privacy/">Privacy page</a>.</p>
				</aside>
				<div className="form-card"><InquiryForm {...content.forms[form]} /></div>
			</div>
		</section>
	)
}

/** Three ways to start, for owners who aren't ready to talk yet. */
export function NextSteps({ current }) {
	const steps = [
		{ id: 'websites', href: '/business/websites/', title: 'I need a website', text: 'Compare two simple plans and tell us which fits.' },
		{ id: 'audit', href: '/business/growth-audit/', title: "I'm not sure what I need", text: 'Get a free, private review of how you look online.' },
		{ id: 'consultation', href: '/business/#consultation', title: "I'd rather just talk", text: 'Book a free consultation, with no obligation.' },
	].filter((s) => s.id !== current)
	return (
		<ul className="next-steps">
			{steps.map((s) => <li key={s.id}><a href={s.href}><strong>{s.title}</strong><span>{s.text}</span><ArrowRight size={18} aria-hidden="true" /></a></li>)}
		</ul>
	)
}
