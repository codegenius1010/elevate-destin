// Analytics + conversion tracking. See docs/SEO_AND_ANALYTICS.md.
//
// - GA4 loads only when VITE_GA_MEASUREMENT_ID is set, and never when the visitor's browser
//   sends Global Privacy Control or Do Not Track.
// - Elements can declare tracking with attributes, so no click handlers are needed:
//     <a data-track="join_click" data-track-location="hero">
// - UTM parameters from the landing URL are kept for the session and attached to every
//   event and form submission.
import { env } from './env.js'

export const EVENTS = {
	JOIN: 'join_click', // kept from the original site so historical reports line up
	INSTAGRAM: 'instagram_profile_click',
	RSVP: 'event_rsvp_click',
	GALLERY_OPEN: 'gallery_open',
	GALLERY_NAVIGATE: 'gallery_navigate',
	VIDEO_PLAY: 'video_play',
	EPISODE_PLAY: 'podcast_episode_play',
	GUEST_START: 'podcast_guest_application_start',
	GUEST_SUBMIT: 'podcast_guest_application_submit',
	CONSULT_START: 'business_consultation_start',
	CONSULT_SUBMIT: 'business_consultation_submit',
	PARTNER_START: 'sponsor_inquiry_start',
	PARTNER_SUBMIT: 'sponsor_inquiry_submit',
	DM_CLICK: 'instagram_dm_click',
	// Elevate Date Nights
	DN_VIEW: 'date_night_view',
	DN_PACKAGE_VIEW: 'date_night_package_view',
	DN_AVAILABILITY_CHECK: 'date_night_availability_check',
	DN_BOOKING_START: 'date_night_booking_start',
	DN_BOOKING_COMPLETE: 'date_night_booking_complete', // sent server-side with value + package once booking is live
	DN_ADD_ON_PURCHASE: 'date_night_add_on_purchase',
	DN_GIFT_CARD_PURCHASE: 'date_night_gift_card_purchase',
	DN_PRIORITY_START: 'date_night_priority_start',
	DN_PRIORITY_SIGNUP: 'date_night_priority_signup',
	DN_VALENTINES_CONVERSION: 'date_night_valentines_conversion', // server-side, on a paid Valentine's booking
	DN_FOUNDING_CONVERSION: 'date_night_founding_conversion', // server-side, on a paid founding-rate booking
	SECOND_SKIN_REFERRAL: 'second_skin_referral',
	PARTNER_REFERRAL: 'partner_referral',
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
const UTM_STORE = 'ed_utm'

export function captureUtm() {
	try {
		const params = new URLSearchParams(window.location.search)
		const utm = Object.fromEntries(UTM_KEYS.filter((k) => params.get(k)).map((k) => [k, params.get(k).slice(0, 100)]))
		if (Object.keys(utm).length) sessionStorage.setItem(UTM_STORE, JSON.stringify({ ...utm, landing_page: window.location.pathname }))
	} catch { /* storage unavailable */ }
}

export function getUtm() {
	try { return JSON.parse(sessionStorage.getItem(UTM_STORE) || '{}') } catch { return {} }
}

const privacySignal = () => typeof navigator !== 'undefined' && (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1')

export function track(name, params = {}) {
	if (typeof window === 'undefined') return
	const payload = { ...getUtm(), ...params, page_path: window.location.pathname }
	if (typeof window.gtag === 'function') window.gtag('event', name, payload)
	if (env.DEV) console.debug('[track]', name, payload)
}

export function initAnalytics() {
	captureUtm()
	const id = env.VITE_GA_MEASUREMENT_ID
	if (id && !privacySignal() && typeof window.gtag !== 'function') {
		window.dataLayer = window.dataLayer || []
		window.gtag = function gtag() { window.dataLayer.push(arguments) }
		window.gtag('js', new Date())
		window.gtag('config', id)
		const s = document.createElement('script')
		s.async = true
		s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
		document.head.appendChild(s)
	}
	// Delegated tracking for any element with data-track.
	document.addEventListener('click', (e) => {
		const el = e.target.closest?.('[data-track]')
		if (!el) return
		const params = {}
		for (const [key, value] of Object.entries(el.dataset)) {
			if (key.startsWith('track') && key !== 'track') params[key.slice(5).replace(/^./, (c) => c.toLowerCase())] = value
		}
		if (el.href) params.link_url = el.href
		track(el.dataset.track, params)
	})
}
