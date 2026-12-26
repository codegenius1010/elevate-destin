import React, { createContext, useContext } from 'react'
import { ArrowRight, ArrowUpRight, Instagram, Send } from 'lucide-react'
import { EVENTS } from '../lib/analytics.js'

/** Site-wide context: { content, path, now }. */
export const SiteContext = createContext(null)
export const useSite = () => useContext(SiteContext)
export const useMedia = (id) => { const { content } = useSite(); return id ? content.media.byId[id] ?? null : null }

export function Eyebrow({ children, light = false }) {
	return <p className={`eyebrow${light ? ' eyebrow--light' : ''}`}><span aria-hidden="true" />{children}</p>
}

/** Photo and first-person bio: the podcast host and the founder of the business side. */
export function PersonCard({ person }) {
	const { name, headline, bio, image, credentials } = person
	return (
		<div className="host">
			{image && <div className="host__photo"><img src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy" /></div>}
			<div className="host__copy">
				{name && <p className="host__name">{name}</p>}
				<h3>{headline}</h3>
				{bio.map((t) => <p key={t}>{t}</p>)}
				{credentials && <p className="host__credentials">{credentials}</p>}
			</div>
		</div>
	)
}

export function SectionHead({ eyebrow, title, intro, light, id, align = 'split', as: H = 'h2' }) {
	return (
		<div className={`section-head section-head--${align}`}>
			<div>
				{eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
				<H id={id}>{title}</H>
			</div>
			{intro && <p className="section-head__intro">{intro}</p>}
		</div>
	)
}

export function ButtonLink({ href, children, variant = 'primary', external, icon = 'arrow', className = '', ...rest }) {
	const Icon = icon === 'external' ? ArrowUpRight : icon === 'send' ? Send : icon === 'instagram' ? Instagram : icon ? ArrowRight : null
	const ext = external ?? /^https?:/.test(href)
	return (
		<a className={`btn btn--${variant} ${className}`} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
			<span>{children}</span>{Icon && <Icon size={18} aria-hidden="true" />}
			{ext && <span className="sr-only"> (opens in a new tab)</span>}
		</a>
	)
}

/** The primary community CTA. Links to the Instagram community group invitation. */
export function JoinButton({ children = 'Join the Community', variant = 'primary', location, className }) {
	const { content } = useSite()
	const url = content.site.instagram.communityInviteUrl
	if (!url) return <a className={`btn btn--${variant} ${className ?? ''}`} href={content.site.instagram.profileUrl} target="_blank" rel="noopener noreferrer" data-track={EVENTS.INSTAGRAM} data-track-location={location}><span>Follow @{content.site.instagram.handle}</span><Instagram size={18} aria-hidden="true" /></a>
	return <ButtonLink href={url} variant={variant} className={className} icon="arrow" data-track={EVENTS.JOIN} data-track-location={location}>{children}</ButtonLink>
}

export function InstagramLink({ location, className = 'text-link', label }) {
	const { content } = useSite()
	const { handle, profileUrl } = content.site.instagram
	return (
		<a className={className} href={profileUrl} target="_blank" rel="noopener noreferrer" data-track={EVENTS.INSTAGRAM} data-track-location={location}>
			<Instagram size={17} aria-hidden="true" /><span>{label ?? `@${handle}`}</span><span className="sr-only">{/instagram/i.test(label ?? '') ? '' : ' on Instagram'} (opens in a new tab)</span>
		</a>
	)
}

export function TextLink({ href, children, light }) {
	return <a className={`text-link${light ? ' text-link--light' : ''}`} href={href}><span>{children}</span><ArrowRight size={16} aria-hidden="true" /></a>
}

/**
 * Responsive image from the media manifest.
 * `sizes` describes the rendered width so the browser picks the right file.
 */
export function Picture({ id, media: given, sizes = '100vw', priority = false, className = '', alt, fit }) {
	const found = useMedia(id)
	const media = given ?? found
	if (!media) return null
	fit = fit ?? media.focus // the photo's own focal point, unless the caller overrides it
	return (
		<img
			className={className}
			src={media.src}
			srcSet={media.srcset}
			sizes={sizes}
			width={media.width}
			height={media.height}
			alt={alt ?? media.alt}
			loading={priority ? 'eager' : 'lazy'}
			decoding={priority ? 'sync' : 'async'}
			{...(priority ? { fetchPriority: 'high' } : {})}
			style={{ backgroundColor: media.color, ...(fit ? { objectPosition: fit } : {}) }}
		/>
	)
}

export function Breadcrumbs({ items }) {
	return (
		<nav className="breadcrumbs" aria-label="Breadcrumb">
			<ol>
				{items.map((c, i) => (
					<li key={c.href}>{i < items.length - 1 ? <a href={c.href}>{c.label}</a> : <span aria-current="page">{c.label}</span>}</li>
				))}
			</ol>
		</nav>
	)
}

export function PageHero({ eyebrow, title, intro, crumbs, children, tone = 'ink' }) {
	return (
		<section className={`page-hero page-hero--${tone}`} aria-labelledby="page-title">
			<div className="wrap">
				{crumbs && <Breadcrumbs items={crumbs} />}
				{eyebrow && <Eyebrow light={tone === 'ink'}>{eyebrow}</Eyebrow>}
				<h1 id="page-title">{title}</h1>
				{intro && <p className="page-hero__intro">{intro}</p>}
				{children}
			</div>
		</section>
	)
}

export function Badge({ children, tone = 'coral' }) {
	return <span className={`badge badge--${tone}`}>{children}</span>
}
