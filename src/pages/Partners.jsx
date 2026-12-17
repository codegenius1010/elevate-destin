import React from 'react'
import { Building2, Camera, Clapperboard, HeartHandshake, Mic, PartyPopper, Store } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { Eyebrow, PageHero, SectionHead, useSite } from '../components/ui.jsx'
import { InquiryForm } from '../components/InquiryForm.jsx'

const TYPES = [
	{ icon: PartyPopper, title: 'Event sponsors', text: 'Put your brand in the room at nights our community looks forward to.', type: 'event-sponsor' },
	{ icon: Mic, title: 'Podcast sponsors', text: 'Support local storytelling with clearly labeled sponsorship of the podcast.', type: 'podcast-sponsor' },
	{ icon: Store, title: 'Local businesses', text: 'Collaborate on experiences, offers for our community, or co-hosted events.', type: 'local-business' },
	{ icon: Building2, title: 'Venues', text: 'Host an Elevate night: rooftops, restaurants, boats, and beautiful spaces.', type: 'venue' },
	{ icon: Camera, title: 'Photographers', text: 'Capture our events and get credited on every photo we publish.', type: 'photographer' },
	{ icon: Clapperboard, title: 'Content creators', text: 'Create with us: event coverage, short-form video, and local stories.', type: 'creator' },
	{ icon: HeartHandshake, title: 'Community organizations', text: 'Let us help bring people and support to your cause.', type: 'community-org' },
]

export default function Partners({ crumbs }) {
	const { content } = useSite()
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow="Partners and sponsors" title={<>Let's build something <em>for the community.</em></>} intro="Elevate Destin works with local businesses, venues, creators, and organizations to create experiences and stories people actually care about." />

			<section className="section section--paper" aria-labelledby="who-title">
				<div className="wrap">
					<SectionHead id="who-title" eyebrow="Who we work with" title={<>Ways to <em>partner.</em></>} />
					<ul className="partner-types">
						{TYPES.map(({ icon: Icon, title, text, type }) => (
							<li key={type}><a href={`?type=${type}#inquiry`}><Icon size={26} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></a></li>
						))}
					</ul>
				</div>
			</section>

			<section className="section section--stone section--tight" aria-labelledby="policy-title">
				<div className="wrap event-intro">
					<div><Eyebrow>Our standards</Eyebrow><h2 id="policy-title" className="h3-size">Editorial is editorial. Sponsored is labeled.</h2></div>
					<div className="event-intro__body">
						<p>Podcast episodes and Local Spotlight features are editorial: we choose who to feature, and no one pays to be featured. Paid placements and sponsorships are always clearly labeled as sponsored.</p>
						<p>We only list partners and sponsors publicly with their permission.</p>
					</div>
				</div>
			</section>

			<section className="section section--paper" id="inquiry" aria-labelledby="inquiry-title">
				<div className="wrap form-layout">
					<aside className="form-aside">
						<Eyebrow>Partnership inquiry</Eyebrow>
						<h2 id="inquiry-title" className="h3-size">Start a conversation</h2>
						<p>Tell us who you are and what you have in mind. We'll get back to you to talk it through.</p>
						<p className="fine-print">We use your details only to respond to your inquiry. See our <a href="/privacy/">Privacy page</a>.</p>
					</aside>
					<div className="form-card"><InquiryForm {...content.forms.partner} /></div>
				</div>
			</section>
		</Layout>
	)
}
