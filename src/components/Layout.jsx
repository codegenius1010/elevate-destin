import React, { useEffect, useRef, useState } from 'react'
import { Instagram, Menu, X } from 'lucide-react'
import { JoinButton, useSite } from './ui.jsx'
import { EVENTS } from '../lib/analytics.js'

function Brand({ onDark = true }) {
	return (
		<a className="brand" href="/" aria-label="Elevate Destin home">
			<img src={onDark ? '/images/logo-dark.svg' : '/images/logo-light.svg'} alt="" width="920" height="190" />
		</a>
	)
}

function isActive(path, href) {
	return href === '/' ? path === '/' : path.startsWith(href)
}

function Header() {
	const { content, path } = useSite()
	const nav = content.site.navigation.filter((n) => n.visible)
	const [open, setOpen] = useState(false)
	const toggleRef = useRef(null)

	useEffect(() => {
		if (!open) return
		const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus() } }
		const onResize = () => { if (window.innerWidth > 1240) setOpen(false) }
		document.addEventListener('keydown', onKey)
		window.addEventListener('resize', onResize)
		document.documentElement.classList.add('menu-open')
		return () => {
			document.removeEventListener('keydown', onKey)
			window.removeEventListener('resize', onResize)
			document.documentElement.classList.remove('menu-open')
		}
	}, [open])

	return (
		<header className="site-header">
			<div className="wrap site-header__inner">
				<Brand />
				<nav className="site-nav" aria-label="Main">
					<ul>
						{nav.map((n) => <li key={n.href}><a href={n.href} {...(isActive(path, n.href) ? { 'aria-current': 'page' } : {})}>{n.label}</a></li>)}
					</ul>
				</nav>
				<JoinButton className="site-header__cta" location="header" />
				<button
					ref={toggleRef}
					type="button"
					className="menu-toggle"
					aria-expanded={open}
					aria-controls="mobile-menu"
					onClick={() => setOpen((o) => !o)}
				>
					{open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
					<span>{open ? 'Close' : 'Menu'}</span>
				</button>
			</div>
			<div id="mobile-menu" className="mobile-menu" hidden={!open}>
				<nav aria-label="Main (mobile)">
					<ul>
						<li><a href="/" {...(path === '/' ? { 'aria-current': 'page' } : {})} onClick={() => setOpen(false)}>Home</a></li>
						{nav.map((n) => <li key={n.href}><a href={n.href} {...(isActive(path, n.href) ? { 'aria-current': 'page' } : {})} onClick={() => setOpen(false)}>{n.label}</a></li>)}
					</ul>
				</nav>
				<JoinButton location="mobile_menu" className="btn--block" />
			</div>
		</header>
	)
}

function Footer() {
	const { content, now } = useSite()
	const { site } = content
	const socials = site.socials.filter((s) => s.url)
	return (
		<footer className="site-footer">
			<div className="wrap">
				<div className="site-footer__top">
					<div className="site-footer__brand">
						<Brand />
						<p>A community, media, and business network for {site.region}.</p>
						<ul className="site-footer__social" aria-label="Social channels">
							{socials.map((s) => (
								<li key={s.id}>
									<a href={s.url} target="_blank" rel="noopener noreferrer" data-track={s.id === 'instagram' ? EVENTS.INSTAGRAM : 'social_click'} data-track-location="footer" aria-label={`${site.name} on ${s.label} (opens in a new tab)`}>
										{s.id === 'instagram' ? <Instagram size={20} aria-hidden="true" /> : s.label}
									</a>
								</li>
							))}
						</ul>
					</div>
					<nav className="site-footer__nav" aria-label="Footer">
						<div>
							<h2>Community</h2>
							<ul>
								<li><a href="/events/">Events</a></li>
								<li><a href="/events/white-social-2026/">The White Social recap</a></li>
								<li><a href="/date-nights/">Date Nights</a></li>
								<li><a href="/about/">About</a></li>
								<li><a href={site.instagram.communityInviteUrl} target="_blank" rel="noopener noreferrer" data-track={EVENTS.JOIN} data-track-location="footer">Join the Community</a></li>
							</ul>
						</div>
						<div>
							<h2>Media</h2>
							<ul>
								<li><a href="/podcast/">{content.podcast.name} podcast</a></li>
								<li><a href="/podcast/become-a-guest/">Become a guest</a></li>
								<li><a href="/local-spotlight/">Local Spotlight</a></li>
								<li><a href="/blog/">Blog</a></li>
							</ul>
						</div>
						<div>
							<h2>Business</h2>
							<ul>
								<li><a href="/business/">Business Solutions</a></li>
								<li><a href="/business/#consultation">Free consultation</a></li>
								<li><a href="/partners/">Partners and sponsors</a></li>
							</ul>
						</div>
					</nav>
				</div>
				<div className="site-footer__bottom">
					<span>© {new Date(now).getUTCFullYear()} {site.name} · {site.region}</span>
					<a href="/privacy/">Privacy</a>
				</div>
			</div>
		</footer>
	)
}

export function Layout({ children, stickyJoin = true }) {
	return (
		<>
			<a className="skip-link" href="#main">Skip to content</a>
			<Header />
			<main id="main" tabIndex={-1}>{children}</main>
			<Footer />
			{stickyJoin && <div className="mobile-join"><JoinButton location="sticky_mobile" className="btn--block" /></div>}
		</>
	)
}
