import React, { useState } from 'react'
import { Share2 } from 'lucide-react'
import { track, EVENTS } from '../lib/analytics.js'

/** Opens the device's share menu, or copies the page address when there isn't one. */
export function ShareButton({ title, kind }) {
	const [message, setMessage] = useState('')
	const share = async () => {
		const url = document.querySelector('link[rel="canonical"]')?.href ?? window.location.href
		track(EVENTS.SHARE, { content_type: kind })
		try {
			if (navigator.share) return await navigator.share({ title, url })
			await navigator.clipboard.writeText(url)
			setMessage('Link copied')
		} catch (e) {
			if (e.name !== 'AbortError') setMessage(`Copy this link: ${url}`)
		}
	}
	return <div className="share"><button type="button" className="btn btn--outline" onClick={share}><span>Share this page</span><Share2 size={18} aria-hidden="true" /></button><span role="status">{message}</span></div>
}
