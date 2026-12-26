import React from 'react'
import { ExternalLink, Headphones } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { Breadcrumbs, ButtonLink, Eyebrow, SectionHead, useSite } from '../components/ui.jsx'
import { VideoCard, YouTubeEmbed } from '../components/Video.jsx'
import { ShareButton } from '../components/ShareButton.jsx'
import { categoryLabel, formatDate } from '../content/queries.js'
import { track, EVENTS } from '../lib/analytics.js'

/** Template for a published podcast episode (/podcast/<slug>/). */
export default function Episode({ ep, business, related, crumbs }) {
	const { content } = useSite()
	const played = () => track(EVENTS.EPISODE_PLAY, { episode: ep.slug, episode_number: ep.number })
	const transcript = ep.transcript ? ep.transcript.split(/\n\s*\n/) : []
	return (
		<Layout>
			<section className="page-hero page-hero--ink" aria-labelledby="page-title">
				<div className="wrap episode-hero">
					<div>
						<Breadcrumbs items={crumbs} />
						<Eyebrow light>{content.podcast.name} · Episode {ep.number}</Eyebrow>
						<h1 id="page-title">{ep.title}</h1>
						<p className="page-hero__intro">
							With {ep.guest.name}{ep.guest.role ? `, ${ep.guest.role}` : ''}{ep.business?.name ? ` of ${ep.business.name}` : ''}
						</p>
						<p className="episode-meta">
							<time dateTime={ep.publishedAt}>{formatDate(ep.publishedAt)}</time>
							{ep.durationMinutes ? ` · ${ep.durationMinutes} min` : ''}
							{ep.business?.category ? ` · ${categoryLabel(content, ep.business.category)}` : ''}
						</p>
						{ep.sponsored && <p className="badge badge--coral">Sponsored episode</p>}
					</div>
					{ep.guest.photo && <img className="episode-hero__photo" src={ep.guest.photo} alt={ep.guest.name} width="480" height="600" />}
				</div>
			</section>

			<section className="section section--paper" aria-labelledby="watch-title">
				<div className="wrap episode-layout">
					<div className="episode-main">
						<h2 id="watch-title" className="sr-only">Watch the episode</h2>
						{ep.video?.provider === 'youtube' && <YouTubeEmbed id={ep.video.id} title={ep.title} onPlay={played} />}
						{ep.video?.provider === 'file' && <VideoCard id={ep.video.mediaId} eventName={EVENTS.EPISODE_PLAY} />}
						{ep.audioUrl && <p><a className="text-link" href={ep.audioUrl} target="_blank" rel="noopener noreferrer" onClick={played}><Headphones size={16} aria-hidden="true" /><span>Listen to the audio</span></a></p>}

						<h2 className="h3-size">About this episode</h2>
						<p className="lede">{ep.summary}</p>

						{ep.takeaways?.length > 0 && (<><h2 className="h3-size">Key takeaways</h2><ul className="checklist">{ep.takeaways.map((t) => <li key={t}>{t}</li>)}</ul></>)}

						{ep.chapters?.length > 0 && (
							<><h2 className="h3-size">Chapters</h2><ol className="chapters">{ep.chapters.map((c) => <li key={c.time}><span>{c.time}</span>{c.title}</li>)}</ol></>
						)}

						{transcript.length > 0 && (
							<details className="transcript">
								<summary>Read the full transcript</summary>
								{transcript.map((p, i) => <p key={i}>{p}</p>)}
							</details>
						)}
					</div>

					<aside className="episode-aside">
						<h2 className="h3-size">{ep.business?.name ?? ep.guest.name}</h2>
						{ep.business?.category && <p className="muted">{categoryLabel(content, ep.business.category)}</p>}
						<ul className="link-list">
							{ep.business?.website && <li><a href={ep.business.website} target="_blank" rel="noopener noreferrer">Website <ExternalLink size={14} aria-hidden="true" /></a></li>}
							{ep.socials?.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} <ExternalLink size={14} aria-hidden="true" /></a></li>)}
						</ul>
						{business && <ButtonLink href={`/local-spotlight/${business.slug}/`} variant="ink">Read the spotlight</ButtonLink>}
						{ep.clips?.length > 0 && (
							<>
								<h3>Short clips</h3>
								<ul className="link-list">{ep.clips.map((c) => <li key={c.url}><a href={c.url} target="_blank" rel="noopener noreferrer">{c.title} <ExternalLink size={14} aria-hidden="true" /></a></li>)}</ul>
							</>
						)}
						<ShareButton title={ep.title} kind="episode" />
					</aside>
				</div>
			</section>

			<section className="section section--paper section--tight">
				<div className="wrap split-cta"><p className="h3-size">Know someone we should talk to, or have a story yourself?</p><ButtonLink href="/podcast/become-a-guest/" variant="ink">Apply to Be a Guest</ButtonLink></div>
			</section>

			{related.length > 0 && (
				<section className="section section--stone" aria-labelledby="more-title">
					<div className="wrap">
						<SectionHead id="more-title" eyebrow="Keep watching" title="More episodes" />
						<ul className="guest-list">{related.map((e) => <li key={e.slug}><a href={`/podcast/${e.slug}/`}><strong>Ep. {e.number}: {e.title}</strong><span>{e.guest.name}</span></a></li>)}</ul>
					</div>
				</section>
			)}
		</Layout>
	)
}
