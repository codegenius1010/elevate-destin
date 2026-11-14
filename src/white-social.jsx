import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowLeft, Camera, Check, Gift, Instagram, Link2, Plus, Users } from 'lucide-react'
import { Brand, DmButton, EVENT, EVENT_PILLARS, INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL, track } from './shared.jsx'
import './styles.css'
import './refresh.css'
import './event.css'

const ICONS = { users: Users, camera: Camera, gift: Gift }

const steps = [
	['Send the word', <>DM <strong>“{EVENT.keyword}”</strong> to <a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer">@{INSTAGRAM_HANDLE}</a> on Instagram.</>],
	['Get your invite', 'We’ll reply with your personal invitation, plus the date, time, and location.'],
	['Show up in white', 'Come solo or with friends. We’ll take care of the introductions.'],
]

const faqs = [
	['Can I come alone?', 'Absolutely. A lot of guests will. Elevate Destin exists to help people meet new people, so the night is set up to make it easy to jump into conversations.'],
	['Is it really free?', `Yes. There’s no ticket. ${EVENT.charity.ask ? `We do ask that guests ${EVENT.charity.ask.charAt(0).toLowerCase()}${EVENT.charity.ask.slice(1)}` : 'We’ll share an easy, optional way to give to local kids with your invite.'}`],
	['Why is it invite only?', 'So we know who’s coming, can plan for the right number of guests, and keep the night welcoming. Getting an invite is easy: just DM us.'],
	['Can I bring a friend?', `Please do. Have them DM “${EVENT.keyword}” too so they get their own invite.`],
	['What should I wear?', `${EVENT.dressCode}. Think linen, lace, sundresses, white button-downs. Comfortable shoes are a plus.`],
	['When do I get my photos?', 'Our photographer will share the gallery with guests after the event. Keep an eye on your DMs and @' + INSTAGRAM_HANDLE + '.'],
	['Is this a dating event?', 'No. It’s a social night for men and women focused on friendships, community, and giving back.'],
]

function ShareButton() {
	const [copied, setCopied] = useState(false)
	const share = async () => {
		track('event_share')
		const url = window.location.href.split('#')[0]
		try {
			if (navigator.share) {
				await navigator.share({ title: `${EVENT.name} · Elevate Destin`, text: `${EVENT.name}: ${EVENT.tagline}. Free, invite only. DM “${EVENT.keyword}” to @${INSTAGRAM_HANDLE}.`, url })
				return
			}
			await navigator.clipboard.writeText(url)
			setCopied(true)
			setTimeout(() => setCopied(false), 2200)
		} catch { /* user dismissed the share sheet */ }
	}
	return <button type="button" className="ws-share" onClick={share}>{copied ? <Check size={17} aria-hidden="true" /> : <Link2 size={17} aria-hidden="true" />}{copied ? 'Link copied' : 'Send to a friend'}</button>
}

function Fact({ label, value, detail }) {
	return <div className="ws-fact"><dt>{label}</dt><dd>{value}{detail && <span>{detail}</span>}</dd></div>
}

function WhiteSocial() {
	const { charity, photographer } = EVENT
	return (
		<>
			<header className="site-header ws-header" id="top">
				<div className="header-inner wrap">
					<Brand href="/" />
					<a className="ws-back" href="/"><ArrowLeft size={16} aria-hidden="true" /> Elevate Destin</a>
					<DmButton className="header-cta" event="dm_white_click_header">DM “{EVENT.keyword}”</DmButton>
				</div>
			</header>

			<main className="ws">
				<section className="ws-hero" aria-labelledby="ws-title">
					<img className="ws-hero__image" src="/images/white-party.webp" alt="Concept illustration of friends dressed in white laughing together at an evening party" fetchPriority="high" />
					<div className="ws-hero__shade" />
					<div className="wrap ws-hero__content">
						<p className="ws-kicker">Elevate Destin presents · Our first event</p>
						<h1 id="ws-title">{EVENT.name}</h1>
						<p className="ws-script">{EVENT.tagline}</p>
						<dl className="ws-hero__facts">
							<Fact label="When" value={EVENT.when} />
							<Fact label="Where" value={EVENT.where} />
							<Fact label="Entry" value={EVENT.cost} />
						</dl>
						<div className="ws-hero__actions">
							<DmButton variant="light" />
							<a className="text-link text-link--light" href="#details">See the details <ArrowDown size={16} aria-hidden="true" /></a>
						</div>
					</div>
				</section>

				<section className="ws-pillars section-pad" aria-labelledby="ws-pillars-title">
					<div className="wrap">
						<p className="eyebrow"><span /> THE NIGHT</p>
						<h2 id="ws-pillars-title">Dress in white.<br /><em>Do some good.</em></h2>
						<div className="ws-pillars__grid">
							{EVENT_PILLARS.map(({ icon, title, text }) => {
								const Icon = ICONS[icon]
								return <article key={title} className="ws-pillar"><Icon size={30} strokeWidth={1.4} aria-hidden="true" /><h3>{title}</h3><p>{title === 'Great photos' && photographer.name ? <>{text} Photos by {photographer.url ? <a href={photographer.url} target="_blank" rel="noopener noreferrer">{photographer.name}</a> : photographer.name}.</> : text}</p></article>
							})}
						</div>
					</div>
				</section>

				<section className="ws-cause section-pad" aria-labelledby="ws-cause-title">
					<div className="wrap ws-cause__grid">
						<div>
							<p className="eyebrow eyebrow--light"><span /> THE CAUSE</p>
							<h2 id="ws-cause-title">A holiday night out <em>that gives back.</em></h2>
						</div>
						<div className="ws-cause__body">
							<p>The holidays aren’t easy for every family on the Emerald Coast. The White Social brings people together for a great night and turns it into something good for local kids this season.</p>
							{charity.name
								? <p className="ws-cause__partner">Benefiting {charity.url ? <a href={charity.url} target="_blank" rel="noopener noreferrer">{charity.name}</a> : charity.name}</p>
								: <p className="ws-cause__partner">Partner details and how to give come with your invite.</p>}
							{(charity.ask || charity.impact) && <ul className="ws-cause__list">{charity.ask && <li><Gift size={18} aria-hidden="true" />{charity.ask}</li>}{charity.impact && <li><Check size={18} aria-hidden="true" />{charity.impact}</li>}</ul>}
						</div>
					</div>
				</section>

				<section className="ws-invite section-pad" id="details" aria-labelledby="ws-invite-title">
					<div className="wrap ws-invite__grid">
						<div>
							<p className="eyebrow"><span /> HOW TO GET IN</p>
							<h2 id="ws-invite-title">Your invite is <em>one DM away.</em></h2>
							<ol className="ws-steps">{steps.map(([title, text], i) => <li key={title}><span>0{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
							<dl className="ws-details">
								<Fact label="When" value={EVENT.when} detail={EVENT.whenDetail} />
								<Fact label="Where" value={EVENT.where} detail={EVENT.whereDetail} />
								<Fact label="Cost" value={EVENT.cost} />
								<Fact label="Dress code" value={EVENT.dressCode} />
								{EVENT.ageNote && <Fact label="Age" value={EVENT.ageNote} />}
							</dl>
							<div className="ws-invite__actions"><DmButton /><ShareButton /></div>
						</div>
						<figure className="ws-flyer">
							<img src="/images/white-social-invite.webp" alt={`${EVENT.name} flyer: ${EVENT.tagline}. Meet new people, great photos, support local kids. DM ${EVENT.keyword} for the invite.`} loading="lazy" width="1199" height="1312" />
							<figcaption>Know someone who’d love this? Send them the link.</figcaption>
						</figure>
					</div>
				</section>

				<section className="faq section-pad" id="faq"><div className="wrap faq__grid"><div><p className="eyebrow"><span /> GOOD TO KNOW</p><h2>Before you<br /><em>RSVP.</em></h2><p className="faq__intro">Anything else? Just ask in the DM.</p></div><div className="faq__list">{faqs.map(([q, a]) => <details key={q}><summary>{q}<Plus size={19} aria-hidden="true" /></summary><p>{a}</p></details>)}</div></div></section>

				<section className="ws-closing">
					<div className="wrap">
						<p className="ws-script">See you in white</p>
						<h2>Good people. Good cause. <em>One great night.</em></h2>
						<DmButton variant="light" />
					</div>
				</section>
			</main>

			<footer className="footer"><div className="wrap footer__inner"><Brand light href="/" /><p>Elevate Destin · Destin & the Emerald Coast</p><span>© 2026 Elevate Destin</span><a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="Elevate Destin on Instagram"><Instagram size={19} aria-hidden="true" /></a></div></footer>
			<div className="mobile-join"><DmButton event="dm_white_click_sticky" /></div>
		</>
	)
}

createRoot(document.getElementById('root')).render(<WhiteSocial />)
