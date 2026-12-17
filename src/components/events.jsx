import React from 'react'
import { Calendar, Clock, Gift, Lock, MapPin } from 'lucide-react'
import { JoinButton, Picture, TextLink, useMedia, useSite } from './ui.jsx'
import { dateParts, formatDate, isPast } from '../content/queries.js'
import { EVENTS } from '../lib/analytics.js'

export function locationLabel(event) {
	const loc = event.location
	if (loc.visibility === 'private') return loc.publicLabel ?? 'Private location'
	return [loc.venue, loc.city && `${loc.city}${loc.region ? `, ${loc.region}` : ''}`].filter(Boolean).join(' · ')
}

export function DateBlock({ date, light }) {
	const { month, day, year } = dateParts(date)
	return (
		<div className={`date-block${light ? ' date-block--light' : ''}`} aria-hidden="true">
			<span className="date-block__month">{month}</span>
			<span className="date-block__day">{day}</span>
			<span className="date-block__year">{year}</span>
		</div>
	)
}

export function EventFacts({ event, light }) {
	const loc = event.location
	return (
		<dl className={`event-facts${light ? ' event-facts--light' : ''}`}>
			<div><dt><Calendar size={16} aria-hidden="true" /> Date</dt><dd>{formatDate(event.date)}</dd></div>
			{event.time && <div><dt><Clock size={16} aria-hidden="true" /> Time</dt><dd>{event.time}</dd></div>}
			<div>
				<dt>{loc.visibility === 'private' ? <Lock size={16} aria-hidden="true" /> : <MapPin size={16} aria-hidden="true" />} Location</dt>
				<dd>{locationLabel(event)}{loc.visibility === 'private' && loc.note && <span>{loc.note}</span>}</dd>
			</div>
		</dl>
	)
}

/** Card used in event lists. Past events link to their recap. */
export function EventCard({ event }) {
	const { now } = useSite()
	const past = isPast(event, now)
	const cover = useMedia(event.cover?.image)
	return (
		<article className={`event-card${cover ? '' : ' event-card--type'}`}>
			<a className="event-card__link" href={`/events/${event.slug}/`}>
				<div className="event-card__media">
					{cover ? <Picture media={cover} sizes="(max-width: 800px) 100vw, 50vw" alt="" /> : <div className="event-card__glow" aria-hidden="true" />}
					<DateBlock date={event.date} />
				</div>
				<div className="event-card__body">
					<p className="event-card__kicker">{past ? 'Event recap' : event.kicker ?? 'Upcoming'}</p>
					<h3>{event.title}</h3>
					<p>{event.summary}</p>
					<p className="event-card__meta">{formatDate(event.date, 'short')} · {locationLabel(event)}</p>
					<span className="text-link"><span>{past ? 'See the recap' : 'Event details'}</span></span>
				</div>
			</a>
		</article>
	)
}

/** The next upcoming event, as a featured panel. */
export function UpcomingFeature({ event, headingLevel: H = 'h3' }) {
	const cover = useMedia(event.cover?.image)
	return (
		<article className={`upcoming${cover ? ' upcoming--media' : ''}`}>
			<div className="upcoming__glow" aria-hidden="true" />
			{cover && <div className="upcoming__media"><Picture media={cover} sizes="(max-width: 1000px) 100vw, 420px" alt="" /></div>}
			<div className="upcoming__date"><DateBlock date={event.date} light /></div>
			<div className="upcoming__body">
				<p className="upcoming__kicker">{event.kicker ?? 'Up next'}</p>
				<H className="upcoming__title">{event.title}</H>
				<p className="upcoming__summary">{event.summary}</p>
				<EventFacts event={event} light />
				{event.highlights?.items?.length > 0 && (
					<div className="upcoming__plans">
						<p className="upcoming__plans-label">{event.highlights.confirmed ? 'The experience' : "What we're planning"}</p>
						<ul className="chips">{event.highlights.items.map((h) => <li key={h}>{h}</li>)}</ul>
					</div>
				)}
				<div className="upcoming__actions">
					{event.rsvpUrl
						? <a className="btn btn--primary" href={event.rsvpUrl} target="_blank" rel="noopener noreferrer" data-track={EVENTS.RSVP} data-track-event={event.slug}><span>RSVP</span></a>
						: <JoinButton location={`upcoming_${event.slug}`}>Join the Community for the invite</JoinButton>}
					<TextLink href={`/events/${event.slug}/`} light>Event details</TextLink>
				</div>
			</div>
		</article>
	)
}

export function ImpactBlock({ initiative, headingId, compact = false }) {
	const photos = [...(initiative.deliveryPhotos ?? []), ...(initiative.photos ?? [])]
	const lead = useMedia(photos[0])
	const second = useMedia(photos[1])
	const b = initiative.beneficiary
	return (
		<div className={`impact${compact ? ' impact--compact' : ''}`}>
			<div className="impact__media">
				{lead && <Picture media={lead} sizes="(max-width: 900px) 100vw, 45vw" className="impact__lead" />}
				{second && !compact && <Picture media={second} sizes="(max-width: 900px) 50vw, 20vw" className="impact__second" />}
			</div>
			<div className="impact__body">
				<p className="impact__label"><Gift size={18} aria-hidden="true" /> {initiative.title}</p>
				<h3 id={headingId}>Benefiting the {b.url ? <a href={b.url} target="_blank" rel="noopener noreferrer">{b.name}</a> : b.name}</h3>
				<p>{initiative.summary}</p>
				{initiative.outcomes?.length > 0 && (
					<dl className="impact__outcomes">{initiative.outcomes.map((o) => <div key={o.label}><dt>{o.label}</dt><dd>{o.value}</dd></div>)}</dl>
				)}
			</div>
		</div>
	)
}

export function NoUpcoming() {
	return (
		<div className="empty-state empty-state--dark">
			<h3>The next event is in the works.</h3>
			<p>Community members hear about new events first. Join the community to be in the loop when invitations open.</p>
			<JoinButton location="no_upcoming" />
		</div>
	)
}
