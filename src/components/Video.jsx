import React, { useRef, useState } from 'react'
import { useMedia } from './ui.jsx'
import { track, EVENTS } from '../lib/analytics.js'

/**
 * Click-to-play video from the media manifest. Nothing downloads until the visitor presses
 * play (preload="none"); the poster is a small WebP. Native controls keep it accessible.
 */
export function VideoCard({ id, className = '', eventName = EVENTS.VIDEO_PLAY }) {
	const video = useMedia(id)
	const posterPhoto = useMedia(video?.posterImage)
	const played = useRef(false)
	if (!video) return null
	const poster = posterPhoto?.src ?? video.poster
	return (
		<figure className={`video-card ${className}`}>
			<div className="video-card__frame" style={{ aspectRatio: `${video.width} / ${video.height}` }}>
				<video
					controls
					playsInline
					preload="none"
					poster={poster}
					width={video.width}
					height={video.height}
					aria-label={video.alt}
					onPlay={() => { if (!played.current) { played.current = true; track(eventName, { video_id: video.id }) } }}
				>
					<source src={video.src} type="video/mp4" />
				</video>
			</div>
			<figcaption>
				<strong>{video.caption ?? video.title}</strong>
				{video.duration ? <span> · {video.duration}s</span> : null}
				{video.credit && <span> · Video: {video.credit}</span>}
			</figcaption>
		</figure>
	)
}

/** Privacy-enhanced YouTube embed that loads only after the visitor clicks. */
export function YouTubeEmbed({ id, title, onPlay }) {
	const [playing, setPlaying] = useState(false)
	const vid = encodeURIComponent(id)
	return (
		<div className="yt">
			{playing
				? <iframe src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
				: (
					<button type="button" className="yt__play" onClick={() => { setPlaying(true); onPlay?.() }} aria-label={`Play video: ${title}`}>
						<img src={`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`} alt="" loading="lazy" width="480" height="360" />
						<span className="yt__icon" aria-hidden="true">▶</span>
					</button>
				)}
		</div>
	)
}
