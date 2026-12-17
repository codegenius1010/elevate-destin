import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Picture } from './ui.jsx'
import { track, EVENTS } from '../lib/analytics.js'

const INITIAL = 13 // lead photo spans 2×2, so 13 fills four full rows of four

/**
 * Responsive photo grid with an accessible lightbox.
 * - Native <dialog> gives focus containment and Escape-to-close.
 * - Arrow keys and swipe navigate; focus returns to the photo that opened it.
 */
export function Gallery({ items, label, initial = INITIAL }) {
	const [showAll, setShowAll] = useState(false)
	const [index, setIndex] = useState(null)
	const dialogRef = useRef(null)
	const openerRefs = useRef([])
	const touch = useRef(null)
	const indexRef = useRef(null)
	indexRef.current = index
	const visible = showAll ? items : items.slice(0, initial)

	const open = (i) => {
		setIndex(i)
		dialogRef.current?.showModal()
		document.documentElement.classList.add('lightbox-open')
		track(EVENTS.GALLERY_OPEN, { gallery: label, photo_id: items[i].id })
	}

	const go = useCallback((delta) => {
		if (indexRef.current == null) return
		const next = (indexRef.current + delta + items.length) % items.length
		setIndex(next)
		track(EVENTS.GALLERY_NAVIGATE, { gallery: label, photo_id: items[next].id })
	}, [items, label])

	const close = () => dialogRef.current?.close()

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		const onClose = () => {
			document.documentElement.classList.remove('lightbox-open')
			const i = indexRef.current
			setIndex(null)
			// If the photo was beyond the initially shown set, fall back to the grid's first button.
			;(openerRefs.current[i] ?? openerRefs.current[0])?.focus()
		}
		dialog.addEventListener('close', onClose)
		return () => dialog.removeEventListener('close', onClose)
	}, [])

	// Preload neighbours so next/previous feel instant.
	useEffect(() => {
		if (index == null) return
		for (const d of [1, -1]) {
			const m = items[(index + d + items.length) % items.length]
			const img = new Image()
			img.sizes = '100vw'
			img.srcset = m.srcset
		}
	}, [index, items])

	const onKeyDown = (e) => {
		if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
		if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
	}
	const onTouchStart = (e) => { touch.current = e.touches[0].clientX }
	const onTouchEnd = (e) => {
		if (touch.current == null) return
		const dx = e.changedTouches[0].clientX - touch.current
		if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1)
		touch.current = null
	}
	// Clicking the backdrop (the dialog element itself) closes it.
	const onDialogClick = (e) => { if (e.target === dialogRef.current) close() }

	const current = index != null ? items[index] : null

	return (
		<div className="gallery">
			<ul className="gallery__grid" aria-label={label}>
				{visible.map((m, i) => (
					<li key={m.id} className={i === 0 ? 'gallery__item gallery__item--lead' : 'gallery__item'}>
						<button type="button" ref={(el) => { openerRefs.current[i] = el }} onClick={() => open(i)} aria-label={`View photo ${i + 1} of ${items.length}: ${m.alt}`}>
							<Picture media={m} sizes={i === 0 ? '(max-width: 700px) 100vw, 50vw' : '(max-width: 700px) 50vw, 25vw'} alt="" />
						</button>
					</li>
				))}
			</ul>
			{!showAll && items.length > initial && (
				<div className="gallery__more">
					<button type="button" className="btn btn--outline" onClick={() => setShowAll(true)}>Show all {items.length} photos</button>
				</div>
			)}

			<dialog ref={dialogRef} className="lightbox" aria-label={`${label} photo viewer`} onKeyDown={onKeyDown} onClick={onDialogClick}>
				{current && (
					<div className="lightbox__inner" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
						<div className="lightbox__bar">
							<p className="lightbox__count" aria-live="polite">{index + 1} / {items.length}</p>
							<button type="button" className="lightbox__btn" onClick={close} autoFocus aria-label="Close photo viewer"><X size={24} aria-hidden="true" /></button>
						</div>
						<figure className="lightbox__figure">
							<img key={current.id} src={current.src} srcSet={current.srcset} sizes="(max-width: 900px) 100vw, 80vw" alt={current.alt} width={current.width} height={current.height} />
							<figcaption>
								{current.caption && <span className="lightbox__caption">{current.caption}</span>}
								<span className="lightbox__alt">{current.alt}</span>
								{current.credit && <span className="lightbox__credit">Photo: {current.credit}</span>}
							</figcaption>
						</figure>
						<button type="button" className="lightbox__btn lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft size={28} aria-hidden="true" /></button>
						<button type="button" className="lightbox__btn lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Next photo"><ChevronRight size={28} aria-hidden="true" /></button>
					</div>
				)}
			</dialog>
		</div>
	)
}
