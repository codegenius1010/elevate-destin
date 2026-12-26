import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { ButtonLink, JoinButton, PageHero, SectionHead, TextLink } from '../components/ui.jsx'
import { EventCard, NoUpcoming, UpcomingFeature } from '../components/events.jsx'

export default function Events({ upcoming, past, crumbs }) {
	const [next, ...later] = upcoming
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow="Elevate Social" title={<>Events in Destin <em>and along 30A.</em></>} intro="Social nights, themed parties, private gatherings, and coastal experiences on the Emerald Coast. Come solo or bring a friend. Everyone's welcome to start a conversation.">
				<div className="actions"><JoinButton location="events_hero" /></div>
			</PageHero>

			<section className="section section--ink section--flush-top" aria-labelledby="upcoming-title">
				<div className="wrap">
					<h2 id="upcoming-title" className="sr-only">Upcoming events</h2>
					{next ? <UpcomingFeature event={next} /> : <NoUpcoming />}
					{later.length > 0 && <ul className="card-grid card-grid--events">{later.map((e) => <li key={e.slug}><EventCard event={e} /></li>)}</ul>}
				</div>
			</section>

			{past.length > 0 && (
				<section className="section section--paper" aria-labelledby="past-title">
					<div className="wrap">
						<SectionHead id="past-title" eyebrow="Past events" title={<>Event <em>recaps.</em></>} intro="Photos, highlights, and the good causes behind every night." />
						<ul className="card-grid card-grid--events">{past.map((e) => <li key={e.slug}><EventCard event={e} /></li>)}</ul>
					</div>
				</section>
			)}

			<section className="section section--stone section--tight" aria-labelledby="host-title">
				<div className="wrap split-cta">
					<div>
						<h2 id="host-title" className="h3-size">Want to sponsor or host an event?</h2>
						<p>We partner with local venues, brands, and organizations to create memorable nights, and to give back while we're at it.</p>
					</div>
					<ButtonLink href="/partners/?type=event-sponsor" variant="ink">Partner with us</ButtonLink>
				</div>
			</section>

			<section className="section section--paper section--tight" aria-labelledby="dates-title">
				<div className="wrap split-cta">
					<div>
						<h2 id="dates-title" className="h3-size">Planning an evening for two?</h2>
						<p>Elevate Date Nights is a private Destin date night with a hot tub, cold plunge and firepit, for one couple at a time.</p>
					</div>
					<TextLink href="/date-nights/">Explore Date Nights</TextLink>
				</div>
			</section>
		</Layout>
	)
}
