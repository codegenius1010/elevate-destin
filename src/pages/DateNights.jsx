import React, { useEffect } from 'react'
import { ArrowRight, Camera, Check, Clock, Gift, Lock, Sparkles } from 'lucide-react'
import { Layout } from '../components/Layout.jsx'
import { Breadcrumbs, Picture, useSite } from '../components/ui.jsx'
import { isDev } from '../lib/env.js'
import { InquiryForm } from '../components/InquiryForm.jsx'
import { track, EVENTS } from '../lib/analytics.js'

const money = (n) => `$${n.toLocaleString('en-US')}`
const isOpen = (mode, status) => mode === 'live' && status === 'live'

function usePageView(name, params) {
	useEffect(() => { track(name, params) }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

function useDN() {
	const { content } = useSite()
	return content.dateNights
}

/** Where a package CTA goes. Until booking is live, every CTA leads to the priority list. */
function packageCta(dn, pkg) {
	if (isOpen(dn.settings.bookingMode, pkg.status)) return { href: `/date-nights/book/?package=${pkg.id}`, label: pkg.cta, event: EVENTS.DN_BOOKING_START }
	return { href: `/date-nights/book/?package=${pkg.id}#priority`, label: 'Join the Priority List', event: 'date_night_priority_click' }
}

const pkgHref = (pkg) => `/date-nights/${pkg.slug}/`

function DnButton({ href, children, variant = 'gold', track: t, trackPackage }) {
	return <a className={`dn-btn dn-btn--${variant}`} href={href} {...(t ? { 'data-track': t } : {})} {...(trackPackage ? { 'data-track-package': trackPackage } : {})}><span>{children}</span><ArrowRight size={18} aria-hidden="true" /></a>
}

function StatusNote() {
	const dn = useDN()
	if (dn.settings.bookingMode === 'live') return null
	return <p className="dn-status"><Sparkles size={16} aria-hidden="true" /> Opening soon in Destin. Join the priority list to hear first when reservations open.</p>
}

function Hero({ eyebrow, title, text, children, crumbs, imageId }) {
	return (
		<section className="dn-hero" aria-labelledby="page-title">
			{imageId ? <Picture id={imageId} className="dn-hero__media" sizes="100vw" priority alt="" /> : <div className="dn-hero__candle" aria-hidden="true" />}
			<div className="dn-hero__shade" aria-hidden="true" />
			<div className="wrap dn-hero__content">
				{crumbs && <Breadcrumbs items={crumbs} />}
				<p className="dn-eyebrow">{eyebrow}</p>
				<h1 id="page-title">{title}</h1>
				{text && <p className="dn-hero__text">{text}</p>}
				{children}
			</div>
		</section>
	)
}

export function PackageCard({ pkg, headingLevel: H = 'h3' }) {
	const dn = useDN()
	const cta = packageCta(dn, pkg)
	return (
		<article className={`dn-package${pkg.recommended ? ' dn-package--featured' : ''}`}>
			{pkg.recommended && <p className="dn-package__flag">Recommended</p>}
			<H className="dn-package__name"><a href={pkgHref(pkg)}>{pkg.name}</a></H>
			{pkg.recommended && <p className="dn-package__why">Our most complete evening, and the one we suggest for an anniversary or a first visit.</p>}
			<p className="dn-package__price">
				{pkg.collections ? <>From <strong>{money(pkg.priceFrom)}</strong></> : <strong>{money(pkg.price)}</strong>} <span>per couple</span>
			</p>
			<p className="dn-package__duration"><Clock size={15} aria-hidden="true" /> {pkg.durationMinutes ? `${pkg.durationMinutes} minutes` : 'Evening itinerary being finalized'}</p>
			<p className="dn-package__summary">{pkg.summary}</p>
			<ul className="dn-list">{(pkg.collections ? ['Couples boudoir session with Second Skin Boudoir', 'Signature Evening inclusions', 'One Boudoir Night per day'] : pkg.includeLabels).map((i) => <li key={i}><Check size={15} aria-hidden="true" />{i}</li>)}</ul>
			<div className="dn-package__actions">
				<DnButton href={cta.href} variant={pkg.recommended ? 'gold' : 'outline'} track={cta.event} trackPackage={pkg.id}>{cta.label}</DnButton>
				<a className="dn-link" href={pkgHref(pkg)}>Details<span className="sr-only"> about {pkg.name}</span></a>
			</div>
		</article>
	)
}

const STEPS = ['Choose your experience.', 'Select your preferred date and time.', 'Complete booking and required guest information.', 'Receive private arrival instructions after confirmation.', 'Enjoy your private experience.']

function Faqs({ items }) {
	return <div className="dn-faq">{items.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
}

function PriorityBand({ title = 'Be first to reserve.', text = 'Reservations are not open yet. Join the priority list and we will contact you personally when they are. It is free, nonbinding, and there is nothing to pay.' }) {
	return (
		<section className="dn-section dn-section--band" aria-labelledby="priority-band-title">
			<div className="wrap dn-band">
				<div><h2 id="priority-band-title">{title}</h2><p>{text}</p></div>
				<DnButton href="/date-nights/book/#priority">Join the Priority List</DnButton>
			</div>
		</section>
	)
}

/**
 * Property photos. Only approved, processed photos render; an empty slot is a labeled placeholder in
 * development and is hidden on the live site. With no photos at all, the section is not rendered.
 */
function DnGallery() {
	const { content } = useSite()
	const slots = content.dateNights.gallery.map((g) => ({ ...g, media: content.media.byId[g.id] ?? null }))
	const shown = slots.filter((g) => g.media || isDev)
	if (!shown.length) return null
	return (
		<section className="dn-section" aria-labelledby="gallery-title">
			<div className="wrap">
				<p className="dn-eyebrow">The space</p>
				<h2 id="gallery-title">A look <em>inside.</em></h2>
				<ul className="dn-gallery">
					{shown.map((g) => (
						<li key={g.id} className={g.media ? '' : 'dn-gallery__slot'}>
							{g.media ? <Picture media={g.media} sizes="(max-width: 700px) 100vw, 33vw" /> : <div><Camera size={22} aria-hidden="true" /><p>{g.label}</p><code>{g.id}.jpg</code><p className="dn-fine">Photo slot (development only)</p></div>}
						</li>
					))}
				</ul>
			</div>
		</section>
	)
}

// ── /date-nights/ ─────────────────────────────────────────────────────────
export default function DateNightsLanding({ packages, giftCardsPublished }) {
	const dn = useDN()
	usePageView(EVENTS.DN_VIEW, { page: 'landing' })
	const amenities = dn.amenities.filter((a) => a.approved)
	return (
		<Layout stickyJoin={false}>
			<div className="dn">
				<Hero eyebrow="Elevate Date Nights · Destin, Florida" title={dn.settings.hero.title} text={dn.settings.hero.text} imageId={dn.settings.hero.image}>
					<div className="dn-actions">
						<DnButton href="#experiences">Explore Experiences</DnButton>
						<DnButton href={giftCardsPublished ? '/date-nights/gift-cards/' : '/date-nights/book/?package=gift-card#priority'} variant="outline">Give the Gift of a Date Night</DnButton>
					</div>
					<StatusNote />
				</Hero>

				<section className="dn-section" aria-labelledby="experience-title">
					<div className="wrap">
						<p className="dn-eyebrow">The experience</p>
						<h2 id="experience-title">Private, prepared, <em>and entirely yours.</em></h2>
						<p className="dn-lede">One couple at a time. Everything is set before you arrive, so the only thing left to do is settle in.</p>
						<ul className="dn-amenities">
							{amenities.map((a) => <li key={a.id} className="dn-amenity"><h3>{a.name}</h3><p>{a.text}</p></li>)}
						</ul>
						<p className="dn-fine">Some amenities are included with specific experiences. See each experience for details.</p>
					</div>
				</section>

				<section className="dn-section dn-section--deep" id="experiences" aria-labelledby="packages-title">
					<div className="wrap">
						<p className="dn-eyebrow">Experiences</p>
						<h2 id="packages-title">Choose <em>your evening.</em></h2>
						<p className="dn-lede">All prices are per couple, for two adults 21 and older.</p>
						<div className="dn-packages">{packages.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
					</div>
				</section>

				<DnGallery />

				<section className="dn-section" aria-labelledby="how-title">
					<div className="wrap dn-split">
						<div>
							<p className="dn-eyebrow">How it works</p>
							<h2 id="how-title">Simple to book. <em>Easy to enjoy.</em></h2>
						</div>
						<ol className="dn-steps">{STEPS.map((s, i) => <li key={s}><span aria-hidden="true">{i + 1}</span>{s}</li>)}</ol>
					</div>
				</section>

				<section className="dn-section dn-section--deep" aria-labelledby="who-title">
					<div className="wrap">
						<p className="dn-eyebrow">Who it's for</p>
						<h2 id="who-title">Any reason <em>to slow down together.</em></h2>
						<ul className="dn-cards">{dn.whoFor.map((w) => <li key={w.title}><h3>{w.title}</h3><p>{w.text}</p></li>)}</ul>
					</div>
				</section>

				<section className="dn-section" aria-labelledby="flow-title">
					<div className="wrap dn-split">
						<div>
							<p className="dn-eyebrow">How the evening flows</p>
							<h2 id="flow-title">At your <em>own pace.</em></h2>
							<p className="dn-fine">A suggested rhythm, not a schedule. Food is limited to s'mores and, with the Signature Evening, charcuterie and strawberries. We do not serve dinner.</p>
						</div>
						<ol className="dn-steps dn-steps--flow">{dn.eveningFlow.map((f, i) => <li key={f.title}><span aria-hidden="true">{i + 1}</span><div><h3>{f.title}</h3><p>{f.text}</p></div></li>)}</ol>
					</div>
				</section>

				<section className="dn-section dn-section--quiet" aria-labelledby="privacy-title">
					<div className="wrap dn-split">
						<div>
							<Lock size={28} strokeWidth={1.4} aria-hidden="true" />
							<p className="dn-eyebrow">Why it's private</p>
							<h2 id="privacy-title">Privacy, <em>by design.</em></h2>
						</div>
						<ul className="dn-list dn-list--roomy">
							<li><Check size={15} aria-hidden="true" />One couple at a time. No other guests, no shared pool, no waiting for a turn.</li>
							<li><Check size={15} aria-hidden="true" />Hosted at a private property in Destin. The location and arrival details are shared only after your reservation is confirmed.</li>
							<li><Check size={15} aria-hidden="true" />Not a hotel, a resort spa, or a rental. It is an hourly experience for two adults, 21 and older, with no overnight stays.</li>
							<li><Check size={15} aria-hidden="true" />Photos are for you. Using any photo for marketing is optional and never a condition of booking.</li>
						</ul>
					</div>
				</section>

				<section className="dn-section dn-section--deep" aria-labelledby="plan-title">
					<div className="wrap">
						<p className="dn-eyebrow">Plan the rest of the night</p>
						<h2 id="plan-title">Make a <em>whole evening of it.</em></h2>
						<div className="dn-guides">
							<a className="dn-guide-link" href="/blog/date-night-ideas-destin/"><h3>Best date night ideas in Destin</h3><p>Sunset spots, dinner, active nights, rainy-night plans, and two sample evenings.</p><span className="dn-link">Read the date night guide</span></a>
							<a className="dn-guide-link" href="/blog/things-to-do-in-destin-for-couples/"><h3>Things to do in Destin for couples</h3><p>A one-day plan and a weekend plan for two, from the beach to dinner.</p><span className="dn-link">Read the couples guide</span></a>
						</div>
					</div>
				</section>

				<section className="dn-section" aria-labelledby="faq-title">
					<div className="wrap dn-split">
						<div><p className="dn-eyebrow">Questions</p><h2 id="faq-title">Good <em>to know.</em></h2></div>
						<Faqs items={dn.faqs} />
					</div>
				</section>

				{dn.settings.bookingMode !== 'live' && <PriorityBand />}
			</div>
		</Layout>
	)
}

// ── /date-nights/<package>/ ───────────────────────────────────────────────
export function PackagePage({ pkg, others, crumbs }) {
	const dn = useDN()
	usePageView(EVENTS.DN_PACKAGE_VIEW, { package: pkg.id })
	const cta = packageCta(dn, pkg)
	const partner = dn.settings.photographyPartner
	const addOns = dn.addOns.filter((a) => a.eligible.includes(pkg.id) && !(a.provides && pkg.includes.includes(a.provides)) && !(a.requiresPhotography && !pkg.includes.includes('couples-photography')))
	return (
		<Layout stickyJoin={false}>
			<div className="dn">
				<Hero crumbs={crumbs} eyebrow={`Elevate Date Nights · ${pkg.collections ? `From ${money(pkg.priceFrom)}` : money(pkg.price)} per couple`} title={pkg.name} text={pkg.summary}>
					<div className="dn-actions"><DnButton href={cta.href} track={cta.event} trackPackage={pkg.id}>{cta.label}</DnButton></div>
					<StatusNote />
				</Hero>

				<section className="dn-section" aria-labelledby="about-title">
					<div className="wrap dn-split">
						<div>
							<p className="dn-eyebrow">{pkg.durationMinutes ? `${pkg.durationMinutes} minutes · for two` : 'For two'}</p>
							<h2 id="about-title">The <em>evening.</em></h2>
						</div>
						<div className="dn-prose">
							{pkg.description.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
							{!pkg.collections && <><h3>Included</h3><ul className="dn-list">{pkg.includeLabels.map((i) => <li key={i}><Check size={15} aria-hidden="true" />{i}</li>)}</ul></>}
							{pkg.photoValue?.approved && <p className="dn-fine">The photo session is a {money(pkg.photoValue.amount)} value.</p>}
							{pkg.photoSession && partner.url && <p className="dn-fine">Photos by our photography partner, <a href={partner.url} target="_blank" rel="noopener noreferrer" data-track={EVENTS.SECOND_SKIN_REFERRAL} data-track-location={pkg.id}>{partner.name}<span className="sr-only"> (opens in a new tab)</span></a>.</p>}
							{pkg.dietaryInfo && <p className="dn-fine">You can share dietary requirements and food allergies when you book.</p>}
						</div>
					</div>
				</section>

				{pkg.collections && (
					<section className="dn-section dn-section--deep" aria-labelledby="collections-title">
						<div className="wrap">
							<p className="dn-eyebrow">Collections</p>
							<h2 id="collections-title">Choose <em>your collection.</em></h2>
							<div className="dn-packages">
								{pkg.collections.map((c) => (
									<article key={c.id} className={`dn-package${c.recommended ? ' dn-package--featured' : ''}`}>
										{c.recommended && <p className="dn-package__flag">Recommended</p>}
										<h3 className="dn-package__name">{c.name}</h3>
										<p className="dn-package__price"><strong>{money(c.price)}</strong> <span>per couple</span></p>
										<ul className="dn-list">{c.items.map((i) => <li key={i}><Check size={15} aria-hidden="true" />{i}</li>)}</ul>
										<div className="dn-package__actions"><DnButton href={`/date-nights/book/?package=${pkg.id}#priority`} variant={c.recommended ? 'gold' : 'outline'} track="date_night_priority_click" trackPackage={`${pkg.id}:${c.id}`}>Join the Priority List</DnButton></div>
									</article>
								))}
							</div>
							<div className="dn-note">
								<p><strong>How the evening flows.</strong> Your photography session comes first, then the evening slows down for the rest of your Signature Evening. We are finalizing the exact itinerary and timing, and we'll share it before reservations open.</p>
								<p><strong>Consent and privacy.</strong> {pkg.consent} Your images are delivered privately by Second Skin Boudoir and are never shown on this website.</p>
								{partner.url && <p><a className="dn-link" href={partner.couplesUrl ?? partner.url} target="_blank" rel="noopener noreferrer" data-track={EVENTS.SECOND_SKIN_REFERRAL} data-track-location={pkg.id}>Learn about couples boudoir photography with {partner.name}<span className="sr-only"> (opens in a new tab)</span></a></p>}
							</div>
						</div>
					</section>
				)}

				{addOns.length > 0 && (
					<section className="dn-section" aria-labelledby="addons-title">
						<div className="wrap">
							<p className="dn-eyebrow">Enhancements</p>
							<h2 id="addons-title">Make it <em>your own.</em></h2>
							<ul className="dn-addons">
								{addOns.map((a) => (
									<li key={a.id}>
										<h3>{a.name}</h3>
										<p className="dn-addons__price">{money(a.price)}{a.priceUnit === 'each' ? ' each' : ''}{a.extraMinutes ? ` · adds ${a.extraMinutes} min` : ''}</p>
										{a.detail && <p>{a.detail}</p>}
										<p className="dn-fine">{a.timing === 'post-session' ? 'Available after your photos are delivered.' : a.extraMinutes ? 'Added at booking, subject to scheduling.' : 'Added at booking.'}</p>
									</li>
								))}
							</ul>
						</div>
					</section>
				)}

				<section className="dn-section dn-section--quiet" aria-labelledby="terms-title">
					<div className="wrap dn-split">
						<div><p className="dn-eyebrow">Before you book</p><h2 id="terms-title">The <em>details.</em></h2></div>
						<div>
							<ul className="dn-list">{dn.bookingTerms.items.map((t) => <li key={t}><Check size={15} aria-hidden="true" />{t}</li>)}</ul>
							{dn.bookingTerms.status !== 'approved' && <p className="dn-fine">Proposed terms. Final booking terms and waiver will be shared before reservations open.</p>}
						</div>
					</div>
				</section>

				{others.length > 0 && (
					<section className="dn-section dn-section--deep" aria-labelledby="others-title">
						<div className="wrap">
							<p className="dn-eyebrow">Also consider</p>
							<h2 id="others-title">Other <em>experiences.</em></h2>
							<div className="dn-packages dn-packages--two">{others.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
						</div>
					</section>
				)}
				{dn.settings.bookingMode !== 'live' && <PriorityBand />}
			</div>
		</Layout>
	)
}

// ── /date-nights/book/ ────────────────────────────────────────────────────
export function BookPage({ crumbs }) {
	const { content } = useSite()
	const dn = content.dateNights
	usePageView(EVENTS.DN_VIEW, { page: 'book' })
	return (
		<Layout stickyJoin={false}>
			<div className="dn">
				<Hero crumbs={crumbs} eyebrow="Elevate Date Nights" title={dn.settings.bookingMode === 'live' ? 'Request Availability' : 'Join the Priority List'} text="Reservations are not open yet. Leave your details and we'll contact you personally when they are. Joining is free and nonbinding: no payment, no commitment." />
				<section className="dn-section" id="priority" aria-labelledby="form-title">
					<div className="wrap form-layout">
						<aside className="form-aside">
							<h2 id="form-title" className="h3-size">What happens next</h2>
							<ul className="dn-list">
								<li><Check size={15} aria-hidden="true" />We'll email you when reservations open, before we announce publicly.</li>
								<li><Check size={15} aria-hidden="true" />Joining the list is not a reservation and there's nothing to pay.</li>
								<li><Check size={15} aria-hidden="true" /><span>We only use your details for Date Night updates. See our <a href="/privacy/">Privacy page</a>.</span></li>
							</ul>
						</aside>
						<div className="form-card form-card--dn"><InquiryForm {...content.forms.priority} /></div>
					</div>
				</section>
			</div>
		</Layout>
	)
}

// ── /date-nights/gift-cards/ (draft until approved) ───────────────────────
export function GiftCardsPage({ campaign, crumbs, now }) {
	const { content } = useSite()
	usePageView(EVENTS.DN_VIEW, { page: 'gift-cards' })
	const promoActive = campaign.endsAt && new Date(now).toISOString().slice(0, 10) <= campaign.endsAt
	return (
		<Layout stickyJoin={false}>
			<div className="dn">
				<Hero crumbs={crumbs} eyebrow={promoActive ? 'Holiday gifting' : 'Gift cards'} title={campaign.title} text="Give an evening that's entirely theirs: a private spa and romantic experience for two in Destin.">
					<StatusNote />
				</Hero>
				<section className="dn-section" aria-labelledby="cards-title">
					<div className="wrap">
						<p className="dn-eyebrow">Choose a gift</p>
						<h2 id="cards-title">Gift <em>an experience.</em></h2>
						<div className="dn-packages">
							{campaign.cards.map((c) => (
								<article key={c.id} className="dn-package">
									<Gift size={26} strokeWidth={1.4} aria-hidden="true" />
									<h3 className="dn-package__name">{c.label}</h3>
									<p className="dn-package__price">{c.amountFrom ? <>From <strong>{money(c.amountFrom)}</strong></> : <strong>{money(c.amount)}</strong>}</p>
									<p className="dn-fine">Personalized message, delivered by email, with a unique redemption code.</p>
								</article>
							))}
						</div>
						{!campaign.salesEnabled && <p className="dn-fine">Gift cards are not on sale yet. Join the list and we'll let you know the moment they are.</p>}
					</div>
				</section>
				<section className="dn-section dn-section--deep" aria-labelledby="gift-form-title">
					<div className="wrap form-layout">
						<aside className="form-aside"><h2 id="gift-form-title" className="h3-size">Get notified</h2><p>Nonbinding and free. We'll email you when gift cards are available.</p></aside>
						<div className="form-card form-card--dn"><InquiryForm {...content.forms.priority} /></div>
					</div>
				</section>
			</div>
		</Layout>
	)
}

// ── /date-nights/valentines/ (draft until approved) ───────────────────────
export function ValentinesPage({ campaign, crumbs }) {
	const { content } = useSite()
	const dn = content.dateNights
	usePageView(EVENTS.DN_VIEW, { page: 'valentines' })
	const fmt = (d) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`))
	return (
		<Layout stickyJoin={false}>
			<div className="dn">
				<Hero crumbs={crumbs} eyebrow={`Valentine's · ${fmt(campaign.dates.start)}–${fmt(campaign.dates.end)}`} title={campaign.title} text="Celebrate Valentine's Day with a private evening for two in Destin.">
					<div className="dn-actions"><DnButton href="/date-nights/book/?package=signature-evening#priority" track="date_night_priority_click" trackPackage="valentines-2027">Join the Valentine's Priority List</DnButton></div>
					<StatusNote />
				</Hero>
				<section className="dn-section" aria-labelledby="v-offers">
					<div className="wrap">
						<p className="dn-eyebrow">Valentine's experiences</p>
						<h2 id="v-offers">This <em>Valentine's.</em></h2>
						<div className="dn-packages dn-packages--two">
							{campaign.offers.map((o) => {
								const pkg = dn.packages.find((p) => p.id === o.package)
								return (
									<article key={o.name} className="dn-package">
										<h3 className="dn-package__name">{o.name}</h3>
										<p className="dn-package__price">{o.price ? <><strong>{money(o.price)}</strong> <span>per couple</span></> : <>From <strong>{money(pkg.priceFrom)}</strong> <span>per couple</span></>}</p>
										<p className="dn-package__summary">{pkg.summary}</p>
										<a className="dn-link" href={pkgHref(pkg)}>See what's included</a>
									</article>
								)
							})}
						</div>
						<p className="dn-fine">Availability is limited to the dates we confirm. Reservations open {fmt(campaign.releaseDate)}, once we are cleared to accept bookings.</p>
					</div>
				</section>
				<PriorityBand title="Plan Valentine's early." />
			</div>
		</Layout>
	)
}
