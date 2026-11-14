import React from 'react'
import { Send } from 'lucide-react'

export const INSTAGRAM_HANDLE = 'elevatedestin'
export const INSTAGRAM_PROFILE_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`
// Opens a direct-message thread with @elevatedestin in the Instagram app (or web).
export const INSTAGRAM_DM_URL = `https://ig.me/m/${INSTAGRAM_HANDLE}`
export const EVENT_PAGE_URL = '/white-social/'

// ─── The White Social: edit these as details are confirmed ──────────────
// Any field left as null is hidden or replaced with a "coming with your invite" note,
// so nothing unconfirmed is published.
export const EVENT = {
	name: 'The White Social',
	tagline: 'A Night for a Cause',
	keyword: 'WHITE',
	when: 'This holiday season',            // e.g. 'Saturday, December 13 · 7–10 PM'
	whenDetail: 'Exact date & time arrive with your invite',
	where: 'Destin, FL',                     // e.g. 'Rooftop at ___, Destin'
	whereDetail: 'Location is shared with invited guests',
	cost: 'Free · Invite only',
	dressCode: 'All white, dressed up or coastal casual',
	ageNote: null,                           // e.g. '21+ — please bring ID'
	charity: {
		name: null,                          // e.g. 'Toys for Tots, Okaloosa County'
		url: null,
		ask: null,                           // e.g. 'Bring one new, unwrapped toy (about $20+).'
		impact: null,                        // e.g. 'Every gift goes to a local child this Christmas.'
	},
	photographer: {
		name: null,                          // e.g. 'Jane Doe Photography'
		url: null,
	},
}

export const EVENT_PILLARS = [
	{ icon: 'users', title: 'Meet new people', text: 'A relaxed, welcoming night built for conversation. Come solo or bring a friend. Everyone is new at a first event.' },
	{ icon: 'camera', title: 'Great photos', text: 'A professional photographer will capture the night, so you leave with photos worth posting.' },
	{ icon: 'gift', title: 'Support local kids', text: 'The night gives back to local kids for the holidays. Good company for a good cause.' },
]

export function track(name) {
	if (typeof window.gtag === 'function') window.gtag('event', name)
}

export function DmButton({ children, variant = 'dark', className = '', event = 'dm_white_click' }) {
	return (
		<a className={`button button--${variant} ${className}`} href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" onClick={() => track(event)}>
			<Send size={17} aria-hidden="true" /><span>{children ?? <>DM <strong>“{EVENT.keyword}”</strong> for the invite</>}</span>
		</a>
	)
}

export function Brand({ light = false, href = '#top' }) {
	return <a className={`brand ${light ? 'brand--light' : ''}`} href={href} aria-label="Elevate Destin home"><img src={light ? '/images/logo-dark.svg' : '/images/logo-light.svg'} alt="" width="920" height="190" /></a>
}
