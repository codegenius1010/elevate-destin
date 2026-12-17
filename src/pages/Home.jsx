import React from 'react'
import { ArrowRight, Camera, Clapperboard, CreditCard, MapPin, Mic, Music, Sparkles, Monitor, Store } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { ButtonLink, Eyebrow, InstagramLink, JoinButton, Picture, SectionHead, TextLink, useSite } from '../components/ui.jsx'
import { ImpactBlock, NoUpcoming, UpcomingFeature } from '../components/events.jsx'
import { VideoCard } from '../components/Video.jsx'
import { formatDate } from '../content/queries.js'

const SERVICE_ICONS = { monitor: Monitor, 'credit-card': CreditCard, clapperboard: Clapperboard, 'map-pin': MapPin, sparkles: Sparkles }
// The five services previewed on the homepage; the full list lives on /business/.
const HOME_SERVICES = ['websites', 'merchant-services', 'social-media', 'local-seo', 'ai-automation']

export default function Home({ upcoming, recap, initiative, businesses, services }) {
	const { content } = useSite()
	const { site, podcast } = content
	const next = upcoming[0]

	return (
		<Layout>
			{/* A: Cinematic hero */}
			<section className="hero" aria-labelledby="hero-title">
				<Picture id="ws-19" className="hero__media" sizes="100vw" priority alt="" />
				<div className="hero__shade" aria-hidden="true" />
				<div className="wrap hero__content">
					<Eyebrow light>Destin · 30A · The Emerald Coast</Eyebrow>
					<h1 id="hero-title">Good People. <em>Better Connections.</em></h1>
					<p className="hero__lede">Discover the people, businesses, and experiences that make the Emerald Coast extraordinary.</p>
					<div className="hero__actions">
						<JoinButton location="hero" />
						<ButtonLink href="/events/" variant="outline-light">Explore Events</ButtonLink>
					</div>
				</div>
				<p className="wrap hero__credit">Photo from The White Social · {recap?.photographer?.name ?? ''}</p>
			</section>

			{/* B: The Elevate experience */}
			<section className="section section--paper" aria-labelledby="divisions-title">
				<div className="wrap">
					<SectionHead id="divisions-title" eyebrow="The Elevate experience" title={<>One community. <em>Four ways in.</em></>} intro="Elevate Destin brings people together, creates experiences worth remembering, tells the stories behind our local businesses, and helps those businesses grow, all rooted in real relationships here at home." />
					<ul className="divisions">
						{site.divisions.map((d) => (
							<li key={d.id} className={`division division--${d.id}`}>
								<a href={d.href} className="division__link">
									<div className="division__media">{d.image ? <Picture id={d.image} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw" alt="" /> : <div className="division__candle" aria-hidden="true" />}</div>
									<div className="division__body">
										<h3>{d.name}</h3>
										<p className="division__line">{d.line}</p>
										<p>{d.text}</p>
										<span className="text-link"><span>{d.cta}</span><ArrowRight size={16} aria-hidden="true" /></span>
									</div>
								</a>
							</li>
						))}
					</ul>
				</div>
			</section>

			{/* C: Upcoming events */}
			<section className="section section--ink" aria-labelledby="upcoming-title">
				<div className="wrap">
					<SectionHead id="upcoming-title" light eyebrow="Upcoming" title={<>What's <em>next.</em></>} intro="Invitations go to our community first. Here's what's coming up." />
					{next ? <UpcomingFeature event={next} /> : <NoUpcoming />}
				</div>
			</section>

			{/* D: Featured event recap */}
			{recap && (
				<section className="section section--paper recap-feature" aria-labelledby="recap-title">
					<div className="wrap">
						<div className="recap-feature__grid">
							<div className="recap-feature__copy">
								<Eyebrow>Event recap · {formatDate(recap.date, 'short')}</Eyebrow>
								<h2 id="recap-title">{recap.title}: <em>our first night.</em></h2>
								<p className="lede">{recap.description[0]}</p>
								<ul className="checklist">{recap.highlights.items.map((h) => <li key={h}>{h}</li>)}</ul>
								<p className="credit-line"><Camera size={16} aria-hidden="true" /> Photos by <a href={recap.photographer.url} target="_blank" rel="noopener noreferrer">{recap.photographer.name}</a> (@{recap.photographer.instagram}) · <Music size={16} aria-hidden="true" /> Music by {recap.entertainment.map((e, i) => (
									<React.Fragment key={e.name}>{i > 0 && ' and '}{e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer">{e.name}</a> : e.name}{e.instagram && ` (@${e.instagram})`}</React.Fragment>
								))}</p>
								<div className="actions">
									<ButtonLink href={`/events/${recap.slug}/`} variant="ink">See the full recap</ButtonLink>
								</div>
							</div>
							<div className="recap-feature__mosaic">
								<Picture id="ws-10" className="mosaic__a" sizes="(max-width: 900px) 100vw, 40vw" />
								<Picture id="ws-03" className="mosaic__b" sizes="(max-width: 900px) 50vw, 20vw" />
								<Picture id="ws-26" className="mosaic__c" sizes="(max-width: 900px) 50vw, 20vw" />
								{recap.videos?.[0] && <VideoCard id={recap.videos[0]} className="mosaic__video" />}
							</div>
						</div>
					</div>
				</section>
			)}

			{/* E: Podcast */}
			<section className="section section--ink podcast-teaser" aria-labelledby="podcast-title">
				<div className="wrap podcast-teaser__grid">
					<div>
						<Eyebrow light>Elevate Media · {podcast.status === 'live' ? 'Now streaming' : 'Coming soon'}</Eyebrow>
						<h2 id="podcast-title" className="podcast-wordmark">{podcast.name}</h2>
						<p className="podcast-teaser__sub">An Elevate Destin Podcast</p>
					</div>
					<div className="podcast-teaser__body">
						<p className="podcast-teaser__tagline">{podcast.tagline}</p>
						<p>{podcast.description} Fun, honest, and conversational. No sales pitches.</p>
						<div className="actions">
							<ButtonLink href="/podcast/become-a-guest/" icon="arrow">Become a Podcast Guest</ButtonLink>
							<TextLink href="/podcast/" light>About the podcast</TextLink>
						</div>
					</div>
					<Mic className="podcast-teaser__mic" size={180} strokeWidth={0.75} aria-hidden="true" />
				</div>
			</section>

			{/* Date Nights feature: its own funnel, separate from the community CTA */}
			<section className="dn-feature" aria-labelledby="dn-feature-title">
				<div className="dn-feature__candle" aria-hidden="true" />
				<div className="wrap dn-feature__inner">
					<p className="dn-eyebrow">Elevate Date Nights · {content.dateNights.settings.bookingMode === 'live' ? 'Now reserving' : 'Opening soon'}</p>
					<h2 id="dn-feature-title">{content.dateNights.settings.homeFeature.title}</h2>
					<p>{content.dateNights.settings.homeFeature.text}</p>
					<a className="dn-btn dn-btn--gold" href="/date-nights/" data-track="date_night_home_click"><span>{content.dateNights.settings.homeFeature.cta}</span><ArrowRight size={18} aria-hidden="true" /></a>
				</div>
			</section>

			{/* F: Local business spotlights */}
			<section className="section section--stone" aria-labelledby="spotlight-title">
				<div className="wrap">
					<SectionHead id="spotlight-title" eyebrow="Local Spotlight" title={<>The people behind <em>the places we love.</em></>} intro="Editorial features on Emerald Coast business owners and entrepreneurs: their stories, their craft, and why they do what they do." />
					{businesses.length > 0 ? (
						<ul className="card-grid">
							{businesses.slice(0, 3).map((b) => (
								<li key={b.slug} className="biz-card">
									<a href={`/local-spotlight/${b.slug}/`}>
										{b.cover && <img src={b.cover} alt="" loading="lazy" />}
										<h3>{b.name}</h3><p>{b.description}</p>
									</a>
								</li>
							))}
						</ul>
					) : (
						<div className="invite-panel">
							<Store size={34} strokeWidth={1.4} aria-hidden="true" />
							<div>
								<h3>Our first spotlights are being filmed.</h3>
								<p>Own a local business with a story worth telling? We'd love to feature you. Being featured is free; it's about celebrating the people who make this place special.</p>
							</div>
							<ButtonLink href="/podcast/become-a-guest/" variant="ink">Get featured</ButtonLink>
						</div>
					)}
				</div>
			</section>

			{/* G: Business solutions (intentionally compact and secondary) */}
			<section className="section section--paper section--tight" aria-labelledby="business-title">
				<div className="wrap business-teaser">
					<div>
						<Eyebrow>Elevate Business</Eyebrow>
						<h2 id="business-title" className="h3-size">Growing a local business? <em>We can help.</em></h2>
						<p>Practical marketing, technology, and customer-experience help for Emerald Coast businesses, from people who know the community.</p>
						<ButtonLink href="/business/#consultation" variant="ink">Request a Free Business Growth Consultation</ButtonLink>
					</div>
					<ul className="service-list">
						{services.filter((s) => HOME_SERVICES.includes(s.id)).map((s) => {
							const Icon = SERVICE_ICONS[s.icon]
							return <li key={s.id}><Icon size={22} strokeWidth={1.6} aria-hidden="true" /><span><strong>{s.title}</strong>{s.status === 'coming-soon' && <em> · launching soon</em>}</span></li>
						})}
					</ul>
				</div>
			</section>

			{/* H: Community impact */}
			{initiative && (
				<section className="section section--lilac" aria-labelledby="impact-title">
					<div className="wrap">
						<SectionHead id="impact-title" eyebrow="Community impact" title={<>More than parties. <em>It's about each other.</em></>} intro="Elevate Destin exists to build real relationships, support local collaboration, and give back to the community we call home." />
						<ImpactBlock initiative={initiative} />
					</div>
				</section>
			)}

			{/* I: Community CTA */}
			<section className="closing" aria-labelledby="closing-title">
				<div className="wrap closing__inner">
					<Eyebrow light>Your invitation is here</Eyebrow>
					<h2 id="closing-title">Your next great connection <em>starts here.</em></h2>
					<p>Join the Elevate Destin community on Instagram to hear about events first, meet new people, and be part of what we're building.</p>
					<div className="actions actions--center">
						<JoinButton location="closing" />
						<InstagramLink location="closing" className="text-link text-link--light" label={`Follow @${site.instagram.handle}`} />
					</div>
				</div>
			</section>
		</Layout>
	)
}
