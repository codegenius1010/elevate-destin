import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { PageHero, useSite } from '../components/ui.jsx'
import { InquiryForm } from '../components/InquiryForm.jsx'

export default function PodcastGuest({ crumbs }) {
	const { content } = useSite()
	const { podcast, forms } = content
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow={`${podcast.name} · Guest applications`} title={<>Become a <em>podcast guest.</em></>} intro={`${podcast.name} spotlights local business owners, entrepreneurs, and interesting personalities, so the community can get to know the people behind the businesses they love.`} />

			<section className="section section--paper" aria-labelledby="apply-title">
				<div className="wrap form-layout">
					<aside className="form-aside">
						<h2 id="apply-title" className="h3-size">Good to know</h2>
						<ul className="checklist">
							<li><strong>It's free.</strong> Being a guest never requires buying anything from Elevate Destin, including our business services.</li>
							<li><strong>It's a conversation, not an ad.</strong> We talk about your story, your journey, and what makes your business yours.</li>
							<li><strong>Local first.</strong> We feature people and businesses from Destin, 30A, and across the Emerald Coast.</li>
							<li><strong>We read every application.</strong> Not every application leads to an episode, but every one gets a careful look, and some become Local Spotlight features.</li>
						</ul>
						<p className="fine-print">We use your details only to review your application and contact you about it. See our <a href="/privacy/">Privacy page</a>.</p>
					</aside>
					<div className="form-card">
						<InquiryForm {...forms.guest} />
					</div>
				</div>
			</section>
		</Layout>
	)
}
