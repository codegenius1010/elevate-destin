import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { Eyebrow, JoinButton, PageHero, Picture, SectionHead, TextLink, useSite } from '../components/ui.jsx'

const VALUES = [
	['Community first', 'Everything we do starts with bringing people together, in real life, not just online.'],
	['Welcoming by design', 'Come solo or with friends. Our events are built for meeting people, so no one stays a stranger for long.'],
	['Support local', 'We shine a light on the people and businesses that make the Emerald Coast what it is.'],
	['Give back', "Every chance we get, we turn a good time into something good for the community."],
]

const FAQS = [
	['Is Elevate Destin a dating group?', "No. Elevate Destin is about friendships, community, and great experiences, not matchmaking. It's a welcoming place to meet new people naturally."],
	['Who is it for?', "Adults on the Emerald Coast, locals and newcomers, men and women, who enjoy meeting people and trying new things."],
	['Where do events happen?', 'Around Destin, 30A, and nearby Emerald Coast communities. Public venues are listed on each event page; private gatherings share their location with invited guests only.'],
	['How do I hear about events?', 'Join our Instagram community. Members hear about events first.'],
	['Can I come to an event alone?', 'Yes, and plenty of people do. Our events are designed for meeting new people.'],
]

export default function About({ crumbs }) {
	const { content } = useSite()
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow="About Elevate Destin" title={<>Bringing the Emerald Coast <em>together.</em></>} intro="Elevate Destin is a community and lifestyle platform for Destin, 30A, and Northwest Florida's Emerald Coast. Our mission is to bring people together, create memorable experiences, support local businesses, and build meaningful relationships throughout our community." />

			<section className="section section--paper" aria-labelledby="story-title">
				<div className="wrap about-story">
					<div>
						<Eyebrow>Our story</Eyebrow>
						<h2 id="story-title">It started with <em>one great night.</em></h2>
						<p className="lede">On December 12, 2026, we hosted our first event, The White Social, at Harry T's Lighthouse in Destin. People came dressed in white, met new friends, danced, and brought toys for local kids.</p>
						<p>That night confirmed what we believed: people here want more ways to connect. Elevate Destin is growing into a home for that: events that bring people together, stories that celebrate local businesses, and practical help for the businesses that make this place special.</p>
						<TextLink href="/events/white-social-2026/">See The White Social recap</TextLink>
					</div>
					<Picture id="ws-10" sizes="(max-width: 900px) 100vw, 50vw" className="about-story__img" />
				</div>
			</section>

			<section className="section section--ink" aria-labelledby="divisions-title">
				<div className="wrap">
					<SectionHead id="divisions-title" light eyebrow="What we do" title={<>{['', 'One division', 'Two divisions', 'Three divisions', 'Four divisions', 'Five divisions'][content.site.divisions.length]}. <em>One community.</em></>} />
					<ul className="division-list">
						{content.site.divisions.map((d) => (
							<li key={d.id}><a href={d.href}><h3>{d.name}</h3><p className="division__line">{d.line}</p><p>{d.text}</p><span className="text-link text-link--light"><span>{d.cta}</span><ArrowRight size={16} aria-hidden="true" /></span></a></li>
						))}
					</ul>
				</div>
			</section>

			<section className="section section--paper" aria-labelledby="values-title">
				<div className="wrap">
					<SectionHead id="values-title" eyebrow="What we value" title={<>A little elevated. <em>Completely approachable.</em></>} />
					<ul className="pillars">{VALUES.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
				</div>
			</section>

			<section className="section section--stone" aria-labelledby="faq-title">
				<div className="wrap faq">
					<div><Eyebrow>Good to know</Eyebrow><h2 id="faq-title">Questions, <em>answered.</em></h2></div>
					<div className="faq__list">{FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
				</div>
			</section>

			<section className="closing" aria-labelledby="closing-title">
				<div className="wrap closing__inner">
					<Eyebrow light>Join us</Eyebrow>
					<h2 id="closing-title">Your next favorite people <em>are out there.</em></h2>
					<div className="actions actions--center"><JoinButton location="about_closing" /></div>
				</div>
			</section>
		</Layout>
	)
}
