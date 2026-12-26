import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { CheckList } from '../components/business.jsx'
import { Eyebrow, PageHero, useSite } from '../components/ui.jsx'

const READY = ['Your business name, phone, email and address or service area', 'Your hours, and the services you want people to ask about', 'Your logo and any brand colors, if you have them', 'Photos you own or have permission to use', 'The domain name you use now, and who manages it', 'Anything you do not want published']

/**
 * What new customers should have ready. Not linked or indexed. The intake form itself is sent privately
 * after an order is confirmed: this public page can't tell who is a customer, so it never collects anything.
 */
export default function Onboarding({ crumbs }) {
	const { content } = useSite()
	const { site } = content
	return (
		<Layout section="business" stickyJoin={false}>
			<PageHero crumbs={crumbs} eyebrow="New customers" title={<>Welcome. <em>Here's what happens next.</em></>} intro="After your order is confirmed, we send you a private link to your intake form. This page helps you get ready for it." />
			<section className="section section--paper" aria-labelledby="ready-title">
				<div className="wrap event-intro">
					<div><Eyebrow>Have these ready</Eyebrow><h2 id="ready-title">A little prep <em>goes a long way.</em></h2></div>
					<div className="event-intro__body">
						<CheckList items={READY} className="tick-list" />
						<p>Missing something? Send what you have. We'll tell you what else is needed before work starts.</p>
					</div>
				</div>
			</section>
			<section className="section section--stone" aria-labelledby="safe-title">
				<div className="wrap event-intro">
					<div><Eyebrow>Stay safe</Eyebrow><h2 id="safe-title">Never send us <em>a password.</em></h2></div>
					<div className="event-intro__body">
						<p>We won't ask for passwords or card numbers by form, email or message. When we need access to something, we'll show you how to invite us, so you can remove us whenever you like.</p>
						<p>Didn't get your private link, or need to change something? Message <a href={site.instagram.dmUrl} target="_blank" rel="noopener noreferrer">@{site.instagram.handle} on Instagram<span className="sr-only"> (opens in a new tab)</span></a>{site.contactEmail && <> or email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></>}.</p>
					</div>
				</div>
			</section>
		</Layout>
	)
}
