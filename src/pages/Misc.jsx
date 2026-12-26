import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { ButtonLink, PageHero, useSite } from '../components/ui.jsx'

export function Privacy({ crumbs }) {
	const { content } = useSite()
	const { site } = content
	return (
		<Layout stickyJoin={false}>
			<PageHero crumbs={crumbs} tone="paper" eyebrow="Privacy" title="Privacy at Elevate Destin" intro="Last updated December 25, 2026" />
			<section className="section section--paper section--flush-top">
				<div className="wrap prose">
					<h2>What we collect</h2>
					<p>When you send us a podcast guest application, a business consultation request, or a partnership inquiry, we collect the details you enter in the form, such as your name, business, email, optional phone number, and message. We also note the page you submitted from and, if you arrived from one of our campaigns, the campaign tags in the link (UTM parameters).</p>
					<h2>Business consultation requests</h2>
					<p>When you request a consultation, we collect your name, business name, email, what you'd like help with and how you'd like to be reached. If you share them, we also collect your phone number, website or Instagram, and what you tell us about your business. We use these details to respond to your request. They are stored in our customer relationship management system, GoHighLevel (LeadConnector).</p>
					<p>If you ask us to text you, we record your consent, the date and time, and the wording you agreed to. We only text you about your request. Message and data rates may apply, and you can reply STOP at any time to opt out. We do not share your phone number or texting consent with others for their marketing.</p>
					<h2>Elevate Date Nights priority list</h2>
					<p>When you join the Date Nights priority list, we collect your name, email, and (if you give it) phone number, the experience you are interested in, and, if you choose to share them, a preferred date and the occasion. We also record that you confirmed you are 21 or older, that you asked us to contact you about availability, whether you opted in to marketing emails, the page you signed up from, and any campaign tags (UTM parameters) in the link that brought you to the site.</p>
					<p>We use these details to tell you when reservations open and to plan our first dates. Joining the list is not a reservation, and we never ask for payment details on it. We send Date Night offers and news by email only if you checked the separate, optional marketing box, and every marketing email has an unsubscribe link. You can ask us to update or delete your details at any time.</p>
					<h2>How we use it</h2>
					<p>We use what you send only to review and respond to your request. We do not sell or rent your information. Apart from the optional box on the Date Nights priority list, submitting a form does not sign you up for marketing emails.</p>
					<h2>Where your details are stored</h2>
					<p>Form submissions are delivered to us through third-party services that process them on our behalf. Date Nights priority list sign-ups are stored in our customer relationship management system, GoHighLevel (LeadConnector), and kept separate from our other lists.</p>
					<h2>Analytics</h2>
					<p>If analytics are enabled on this site, we use Google Analytics to understand which pages and links are useful, for example how many people click "Join the Community," view a Date Nights experience, or join the priority list. These measurements record the page, the experience or occasion chosen, and campaign tags. They never include your name, email, or phone number. Analytics are not loaded if your browser sends a Global Privacy Control or Do Not Track signal.</p>
					<h2>Photos from our events</h2>
					<p>We publish event photos to share and celebrate our community. If you appear in a photo and would like it removed, message us and we will take it down.</p>
					<h2>Links to other sites</h2>
					<p>We link to Instagram and other sites. Their privacy practices are their own.</p>
					<h2>Contact</h2>
					<p>Questions or removal requests: message <a href={site.instagram.dmUrl} target="_blank" rel="noopener noreferrer">@{site.instagram.handle} on Instagram</a>{site.contactEmail && <> or email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></>}.</p>
				</div>
			</section>
		</Layout>
	)
}

export function NotFound() {
	return (
		<Layout>
			<PageHero eyebrow="404" title={<>This page <em>wandered off.</em></>} intro="The page you're looking for doesn't exist or has moved.">
				<div className="actions"><ButtonLink href="/">Back to home</ButtonLink><ButtonLink href="/events/" variant="outline-light">See events</ButtonLink></div>
			</PageHero>
		</Layout>
	)
}

/** Static-host-friendly redirect for retired URLs (meta refresh is in the <head>). */
export function Redirect({ to, label }) {
	return (
		<Layout stickyJoin={false}>
			<PageHero eyebrow="This page has moved" title={label}>
				<div className="actions"><ButtonLink href={to}>Continue to {label}</ButtonLink></div>
			</PageHero>
		</Layout>
	)
}
