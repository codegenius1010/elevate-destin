import React from 'react'
import { Coffee, Mic, Sparkles, Users } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { Breadcrumbs, ButtonLink, Eyebrow, InstagramLink, PersonCard, SectionHead, TextLink, useSite } from '../components/ui.jsx'
import { FilterableList } from '../components/FilterableList.jsx'
import { categoryLabel, formatDate } from '../content/queries.js'

function EpisodeCard({ ep }) {
	return (
		<article className="episode-card">
			<a href={`/podcast/${ep.slug}/`}>
				{(ep.cover ?? ep.guest?.photo) && <img src={ep.cover ?? ep.guest.photo} alt="" loading="lazy" />}
				<p className="episode-card__num">Episode {ep.number} · {formatDate(ep.publishedAt, 'short')}</p>
				<h3>{ep.title}</h3>
				<p>{ep.guest.name}{ep.business?.name ? `, ${ep.business.name}` : ''}{ep.city ? ` · ${ep.city}` : ''}</p>
				<p className="episode-card__summary">{ep.summary}</p>
			</a>
		</article>
	)
}

const PILLARS = [
	{ icon: Users, title: 'Real people', text: 'Owners, founders, makers, and characters from Destin, 30A, and across the Emerald Coast.' },
	{ icon: Coffee, title: 'Real conversations', text: 'Relaxed and fun. More "how did you get here?" than "here\'s our special offer."' },
	{ icon: Sparkles, title: 'Real discovery', text: "Find new favorite spots and get to know who's behind them, so you can support local with intention." },
]

export default function Podcast({ episodes, crumbs }) {
	const { content } = useSite()
	const { podcast } = content
	const live = podcast.status === 'live' && episodes.length > 0
	const guests = episodes.filter((e) => e.guest?.name).slice(0, 6)
	return (
		<Layout>
			<section className="podcast-hero" aria-labelledby="page-title">
				<div className="wrap">
					<Breadcrumbs items={crumbs} />
					<Eyebrow light>Elevate Media · {live ? 'Now streaming' : 'Coming soon'}</Eyebrow>
					<h1 id="page-title" className="podcast-wordmark">{podcast.name}</h1>
					<p className="podcast-hero__sub">An Elevate Destin Podcast</p>
					<p className="podcast-hero__tagline">{podcast.tagline}</p>
					<div className="actions">
						<ButtonLink href="/podcast/become-a-guest/">Apply to Be a Guest</ButtonLink>
						<InstagramLink location="podcast_hero" className="text-link text-link--light" label="Follow along on Instagram" />
					</div>
				</div>
				<Mic className="podcast-hero__mic" size={260} strokeWidth={0.6} aria-hidden="true" />
			</section>

			<section className="section section--paper" aria-labelledby="mission-title">
				<div className="wrap event-intro">
					<div>
						<Eyebrow>The show</Eyebrow>
						<h2 id="mission-title">Meet the people <em>behind the places.</em></h2>
					</div>
					<div className="event-intro__body">
						<p>{podcast.description}</p>
						<p>Every business on the Emerald Coast started with someone taking a chance. {podcast.name} is where we hear those stories: the wins, the detours, and what it's really like to build something here.</p>
					</div>
				</div>
				<div className="wrap">
					<ul className="pillars">{PILLARS.map(({ icon: Icon, title, text }) => <li key={title}><Icon size={28} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></li>)}</ul>
				</div>
			</section>

			{podcast.hosts.length > 0 && (
				<section className="section section--stone" aria-labelledby="hosts-title">
					<div className="wrap">
						<Eyebrow>{podcast.hosts.length > 1 ? 'Your hosts' : 'Your host'}</Eyebrow>
						<h2 id="hosts-title">{podcast.hosts.length > 1 ? <>Meet the <em>hosts.</em></> : <>Meet the <em>host.</em></>}</h2>
						<ul className="hosts">
							{podcast.hosts.map((h) => <li key={h.id}><PersonCard person={h} /></li>)}
						</ul>
					</div>
				</section>
			)}

			<section className="section section--ink" aria-labelledby="episodes-title">
				<div className="wrap">
					<SectionHead id="episodes-title" light eyebrow="Episodes" title={live ? <>Latest <em>episodes.</em></> : <>First episodes <em>coming soon.</em></>} intro={live ? undefined : "We're lining up our first conversations now. Follow along on Instagram to catch the premiere."} />
					{live ? (
						<FilterableList noun={{ one: 'episode', many: 'episodes' }} categoryLabel={(id) => categoryLabel(content, id)} items={episodes.map((ep) => ({ key: ep.slug, category: ep.business?.category, city: ep.city, text: [ep.title, ep.guest.name, ep.business?.name, ep.city, ep.summary, categoryLabel(content, ep.business?.category)].join(' '), node: <EpisodeCard ep={ep} /> }))} />
					) : (
						<div className="empty-state empty-state--dark">
							<h3>Want to be one of our first guests?</h3>
							<p>We're looking for local business owners, entrepreneurs, and interesting personalities with a story to tell. Interviews are remote, take about 30 minutes, and are always free.</p>
							<ButtonLink href="/podcast/become-a-guest/">Apply to be a guest</ButtonLink>
						</div>
					)}
					{podcast.platforms.length > 0 && (
						<ul className="platforms" aria-label="Listen and watch on">{podcast.platforms.map((p) => <li key={p.label}><a className="text-link text-link--light" href={p.url} target="_blank" rel="noopener noreferrer">{p.label}</a></li>)}</ul>
					)}
				</div>
			</section>

			{guests.length > 0 && (
				<section className="section section--paper" aria-labelledby="guests-title">
					<div className="wrap">
						<SectionHead id="guests-title" eyebrow="Featured guests" title="On the show" />
						<ul className="guest-list">{guests.map((e) => <li key={e.slug}><a href={`/podcast/${e.slug}/`}><strong>{e.guest.name}</strong>{e.business?.name && <span>{e.business.name}</span>}</a></li>)}</ul>
					</div>
				</section>
			)}

			<section className="section section--stone section--tight" aria-labelledby="sponsor-title">
				<div className="wrap split-cta">
					<div>
						<h2 id="sponsor-title" className="h3-size">Sponsor {podcast.name}</h2>
						<p>Put your brand alongside local stories the community actually wants to watch. Sponsorships are always clearly labeled and never change what our guests say.</p>
					</div>
					<ButtonLink href="/partners/?type=podcast-sponsor" variant="ink">Sponsorship inquiry</ButtonLink>
				</div>
			</section>

			<section className="section section--paper section--tight">
				<div className="wrap split-cta">
					<p className="h3-size">Know someone with a great local story?</p>
					<TextLink href="/podcast/become-a-guest/">Send them our guest application</TextLink>
				</div>
			</section>
		</Layout>
	)
}
