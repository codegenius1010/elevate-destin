import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { CheckList, Faq } from '../components/business.jsx'
import { ButtonLink, Eyebrow, PageHero, SectionHead, useSite } from '../components/ui.jsx'
import { InquiryForm } from '../components/InquiryForm.jsx'

const STEPS = [
	['Apply', 'Tell us who you are and a little of your story. It takes a couple of minutes.'],
	['Pick a time', "If it's a fit, you choose a time that suits you. Times are shown in your own time zone when you book."],
	['Have a conversation', 'We talk by video for about 30 minutes. Allow 45, so nobody has to rush.'],
	['Look it over', 'We confirm permissions and check the facts with you before anything is published.'],
]
const TOPICS = ['How you got started', 'What makes your business different', 'The hard parts, and what they taught you', 'Where you are headed next', 'Advice for someone starting out']
export const guestFaqs = [
	{ question: 'Does it cost anything?', answer: 'No. Being a guest is free, and you never need to buy anything from Elevate Destin.' },
	{ question: 'Is this a sales call?', answer: "No. It's a conversation about your story. If you're ever curious about our business services, that's a separate conversation you'd ask for." },
	{ question: 'What do I need?', answer: 'A computer or phone with a camera, a quiet room and a steady internet connection. Headphones help. We send simple instructions beforehand.' },
	{ question: 'Do I need to come to a studio?', answer: 'No. Interviews are remote, so you can join from your office, your shop or your kitchen table.' },
	{ question: 'What if I need to reschedule?', answer: 'Just let us know. Life and business happen.' },
	{ question: 'Is every application accepted?', answer: "Not every application leads to an episode, but we read them all. Whether you're a customer of ours never affects the decision." },
]

export default function PodcastGuest({ crumbs }) {
	const { podcast, forms, site } = useSite().content
	const offer = podcast.guestOffer
	return (
		<Layout stickyCta={{ href: '#apply', label: 'Apply to Be a Guest' }}>
			<PageHero crumbs={crumbs} eyebrow={`${podcast.name} · Be a guest`} title={<>Tell your story. <em>Showcase your business.</em></>} intro="Join us for a complimentary 30-minute video conversation celebrating the entrepreneurs behind the Emerald Coast. It's remote, relaxed and free.">
				<div className="actions"><ButtonLink href="#apply">Apply to Be a Guest</ButtonLink></div>
			</PageHero>

			<section className="section section--stone" aria-labelledby="expect-title">
				<div className="wrap">
					<SectionHead id="expect-title" eyebrow="What to expect" title={<>Easy, <em>start to finish.</em></>} />
					<ol className="timeline">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
				</div>
			</section>

			<section className="section section--paper" aria-labelledby="talk-title">
				<div className="wrap event-intro">
					<div>
						<Eyebrow>The conversation</Eyebrow>
						<h2 id="talk-title">Your story, <em>not a sales pitch.</em></h2>
						<p className="lede talk-lede">We feature owners, founders, makers and community builders from Destin, 30A and across the Emerald Coast.</p>
					</div>
					<div className="event-intro__body">
						<h3>What we might talk about</h3>
						<CheckList items={TOPICS} className="tick-list" />
						{offer.confirmed && <><h3>What you receive</h3><CheckList items={offer.items} className="tick-list" /></>}
					</div>
				</div>
			</section>

			<section className="section section--stone" id="apply" aria-labelledby="apply-title">
				<div className="wrap form-layout">
					<aside className="form-aside">
						<Eyebrow>Guest application</Eyebrow>
						<h2 id="apply-title" className="h3-size">Apply to be a guest</h2>
						<CheckList className="tick-list" items={['Free, with nothing to buy', 'Remote, about 30 minutes', 'Every application is read by a person']} />
						<p className="fine-print">We use your details only to review your application and contact you about it. See our <a href="/privacy/">Privacy page</a>.</p>
					</aside>
					<div className="form-card"><InquiryForm {...forms.guest} /></div>
				</div>
			</section>

			<Faq items={guestFaqs} tone="paper" />

			<p className="wrap fine-print editorial-line">{site.name} chooses guests on the strength of their story. Sponsorships are always labeled, and buying a service never affects who is featured.</p>
		</Layout>
	)
}
