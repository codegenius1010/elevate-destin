import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { ButtonLink, PageHero, useSite } from '../components/ui.jsx'

export function Privacy({ crumbs }) {
	const { content } = useSite()
	const { site } = content
	return (
		<Layout stickyJoin={false}>
			<PageHero crumbs={crumbs} tone="paper" eyebrow="Privacy" title="Privacy at Elevate Destin" intro="Last updated December 17, 2026" />
			<section className="section section--paper section--flush-top">
				<div className="wrap prose">
					<h2>What we collect</h2>
					<p>When you send us a podcast guest application, a business consultation request, or a partnership inquiry, we collect the details you enter in the form, such as your name, business, email, optional phone number, and message. We also note the page you submitted from and, if you arrived from one of our campaigns, the campaign tags in the link (UTM parameters).</p>
					<h2>How we use it</h2>
					<p>We use what you send only to review and respond to your request. We do not sell or rent your information. Submitting a form does not sign you up for marketing emails.</p>
					<h2>Form provider</h2>
					<p>Form submissions are delivered to us through a third-party form service, which processes them on our behalf.</p>
					<h2>Analytics</h2>
					<p>If analytics are enabled on this site, we use Google Analytics to understand which pages and links are useful, for example how many people click "Join the Community." Analytics are not loaded if your browser sends a Global Privacy Control or Do Not Track signal.</p>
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
