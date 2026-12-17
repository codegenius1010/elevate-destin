import React from 'react'
import { Camera, Music } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { Breadcrumbs, ButtonLink, Eyebrow, JoinButton, Picture, SectionHead, useMedia } from '../components/ui.jsx'
import { EventCard, EventFacts, ImpactBlock } from '../components/events.jsx'
import { Gallery } from '../components/Gallery.jsx'
import { VideoCard } from '../components/Video.jsx'
import { EVENTS } from '../lib/analytics.js'

function Hero({ event, past, crumbs }) {
	const cover = useMedia(event.cover?.image)
	return (
		<section className={`event-hero${cover ? '' : ' event-hero--type'}`} aria-labelledby="page-title">
			{cover ? <Picture media={cover} className="event-hero__media" sizes="100vw" priority alt="" /> : <div className="event-hero__glow" aria-hidden="true" />}
			<div className="event-hero__shade" aria-hidden="true" />
			<div className="wrap event-hero__content">
				<Breadcrumbs items={crumbs} />
				<Eyebrow light>{past ? `Event recap · ${event.kicker ?? ''}` : event.kicker ?? 'Upcoming event'}</Eyebrow>
				<h1 id="page-title">{event.title}</h1>
				{event.tagline && <p className="event-hero__tagline">{event.tagline}</p>}
				<EventFacts event={event} light />
			</div>
		</section>
	)
}

// "https://www.example.com/path" -> "example.com"
const displayDomain = (url) => new URL(url).hostname.replace(/^www\./, '')

function Credits({ event }) {
	const { photographer, entertainment, sponsors } = event
	if (!photographer && !entertainment?.length && !sponsors?.length) return null
	return (
		<section className="section section--paper" aria-labelledby="credits-title">
			<div className="wrap">
				<SectionHead id="credits-title" eyebrow="Thank you" title={<>The people who <em>made the night.</em></>} />
				<ul className="credits">
					{photographer && (
						<li className="credit">
							<Camera size={26} strokeWidth={1.5} aria-hidden="true" />
							<p className="credit__role">Photography</p>
							<h3>{photographer.name}</h3>
							<p>Every photo on this page was captured by {photographer.name}. Thank you for documenting our first night so beautifully.</p>
							<a className="text-link" href={photographer.url} target="_blank" rel="noopener noreferrer" data-track="partner_profile_click" data-track-partner="photographer">
								<span>@{photographer.instagram}</span><span className="sr-only"> on Instagram (opens in a new tab)</span>
							</a>
						</li>
					)}
					{entertainment?.length > 0 && (
						<li className="credit">
							<Music size={26} strokeWidth={1.5} aria-hidden="true" />
							<p className="credit__role">Music</p>
							<h3>{entertainment.map((e) => e.name).join(' & ')}</h3>
							<p>Thank you for setting the soundtrack for the night.</p>
							{entertainment.filter((e) => e.url).map((e) => (
								<a key={e.name} className="text-link" href={e.url} target="_blank" rel="noopener noreferrer" data-track="partner_profile_click" data-track-partner={`dj_${e.instagram ?? e.name}`}>
									<span>{e.name}{e.instagram ? ` · @${e.instagram}` : ''}</span><span className="sr-only"> on Instagram (opens in a new tab)</span>
								</a>
							))}
						</li>
					)}
				</ul>
				{sponsors?.filter((s) => s.approved).length > 0 && (
					<div className="sponsors">
						<h3 className="sponsors__title">With thanks to our sponsors</h3>
						<ul>
							{sponsors.filter((s) => s.approved).map((s) => (
								<li key={s.name} className="sponsor">
									{s.logo ? <img src={s.logo} alt={s.name} loading="lazy" /> : <p className="sponsor__name">{s.name}</p>}
									{s.url && (
										<a className="text-link" href={s.url} target="_blank" rel="noopener noreferrer" data-track="partner_profile_click" data-track-partner={`sponsor_site_${s.instagram ?? s.name}`}>
											<span>{s.urlLabel ?? displayDomain(s.url)}</span><span className="sr-only"> ({s.name} website, opens in a new tab)</span>
										</a>
									)}
									{s.instagram && (
										<a className="text-link" href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noopener noreferrer" data-track="partner_profile_click" data-track-partner={`sponsor_ig_${s.instagram}`}>
											<span>@{s.instagram}</span><span className="sr-only"> ({s.name} on Instagram, opens in a new tab)</span>
										</a>
									)}
								</li>
							))}
						</ul>
					</div>
				)}
			</div>
		</section>
	)
}

export default function EventPage({ event, past, gallery, initiative, related, crumbs }) {
	return (
		<Layout>
			<Hero event={event} past={past} crumbs={crumbs} />

			{/* Introduction */}
			<section className="section section--paper" aria-labelledby="intro-title">
				<div className="wrap event-intro">
					<div>
						<Eyebrow>{past ? 'The night' : 'About this event'}</Eyebrow>
						<h2 id="intro-title">{event.introHeading ? <>{event.introHeading[0]} <em>{event.introHeading[1]}</em></> : past ? <>How the night <em>came together.</em></> : <>Save <em>the date.</em></>}</h2>
					</div>
					<div className="event-intro__body">
						{event.description.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
						{past && event.recapIntro && <p>{event.recapIntro}</p>}
						{!past && (
							<div className="actions">
								{event.rsvpUrl
									? <ButtonLink href={event.rsvpUrl} data-track={EVENTS.RSVP} data-track-event={event.slug}>RSVP</ButtonLink>
									: <JoinButton location={`event_${event.slug}`}>Join the Community for the invite</JoinButton>}
							</div>
						)}
					</div>
				</div>
			</section>

			{/* Highlights */}
			{event.highlights?.items?.length > 0 && (
				<section className="section section--ink section--tight" aria-labelledby="highlights-title">
					<div className="wrap highlights">
						<div>
							<Eyebrow light>{event.highlights.confirmed ? 'Highlights' : "What we're planning"}</Eyebrow>
							<h2 id="highlights-title" className="h3-size">{event.highlights.confirmed ? (past ? 'What made the night' : 'The experience') : 'The vibe we have in mind'}</h2>
							{!event.highlights.confirmed && <p className="muted-light">Plans may change. Final details go out with invitations.</p>}
						</div>
						<ul className="highlights__list">{event.highlights.items.map((h, i) => <li key={h}><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{h}</li>)}</ul>
					</div>
				</section>
			)}

			{/* Video highlights */}
			{event.videos?.length > 0 && (
				<section className="section section--paper" aria-labelledby="videos-title">
					<div className="wrap">
						<SectionHead id="videos-title" eyebrow="Watch" title={<>Video <em>highlights.</em></>} />
						<div className="video-row">{event.videos.map((v) => <VideoCard key={v} id={v} />)}</div>
					</div>
				</section>
			)}

			{/* Gallery */}
			{gallery?.length > 0 && (
				<section className="section section--stone" aria-labelledby="gallery-title">
					<div className="wrap">
						<SectionHead id="gallery-title" eyebrow="Gallery" title={<>The night <em>in photos.</em></>} intro={event.photographer ? `${gallery.length} photos by ${event.photographer.name}. Select any photo to view it full size.` : undefined} />
						<Gallery items={gallery} label={`${event.title} photos`} />
					</div>
				</section>
			)}

			{/* Community impact */}
			{initiative && (
				<section className="section section--lilac" aria-labelledby="impact-title">
					<div className="wrap">
						<SectionHead id="impact-title" eyebrow="Community impact" title={<>A night out <em>that gave back.</em></>} intro="The holidays aren't easy for every family on the Emerald Coast. This one was for local kids." />
						<ImpactBlock initiative={initiative} />
					</div>
				</section>
			)}

			{past && <Credits event={event} />}

			{/* Join + partner CTAs */}
			<section className="closing" aria-labelledby="closing-title">
				<div className="wrap closing__inner">
					<Eyebrow light>{past ? "Don't miss the next one" : 'Get the invite'}</Eyebrow>
					<h2 id="closing-title">{past ? <>Be there <em>next time.</em></> : <>Invitations go to <em>our community first.</em></>}</h2>
					<p>Join the Elevate Destin community on Instagram to hear about upcoming events before anyone else.</p>
					<div className="actions actions--center"><JoinButton location={`closing_${event.slug}`} /></div>
				</div>
			</section>

			<section className="section section--stone section--tight" aria-labelledby="partner-title">
				<div className="wrap split-cta">
					<div>
						<h2 id="partner-title" className="h3-size">Partner on a future event</h2>
						<p>Venues, sponsors, photographers, and community organizations: let's create something memorable together.</p>
					</div>
					<ButtonLink href="/partners/?type=event-sponsor" variant="ink">Start a conversation</ButtonLink>
				</div>
			</section>

			{related.length > 0 && (
				<section className="section section--paper" aria-labelledby="related-title">
					<div className="wrap">
						<SectionHead id="related-title" eyebrow="More from Elevate Social" title="Related events" />
						<ul className="card-grid card-grid--events">{related.map((e) => <li key={e.slug}><EventCard event={e} /></li>)}</ul>
					</div>
				</section>
			)}
		</Layout>
	)
}
