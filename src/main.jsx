import React from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowRight, Camera, Gift, Instagram, Plus, Users } from 'lucide-react'
import { Brand, DmButton, EVENT, EVENT_PAGE_URL, EVENT_PILLARS, INSTAGRAM_PROFILE_URL } from './shared.jsx'
import './styles.css'
import './refresh.css'
import './event.css'

const PILLAR_ICONS = { users: Users, camera: Camera, gift: Gift }

// Update this URL if the Instagram group invitation changes.
const INSTAGRAM_GROUP_INVITE_URL = 'https://ig.me/j/ENzCLTbCvCcuTiFY/'

const experiences = [
	{
		number: '01',
		title: 'Sunset Socials',
		description: 'Good drinks, good views, even better company.',
		image: '/images/social-cocktails.webp',
		alt: 'Concept illustration of friends sharing drinks by the coast',
		label: 'Good people, golden hour',
	},
	{
		number: '02',
		title: 'Private House Parties',
		description: 'Intimate, invitation-only gatherings with great music, relaxed conversation, and a little extra atmosphere.',
		image: '/images/private-house-party.webp',
		alt: 'Concept illustration of friends gathering on a home patio under string lights',
		label: 'A night worth staying out for',
	},
	{
		number: '03',
		title: 'Themed Experiences',
		description: 'White parties, dressed-up nights, and events worth putting on your calendar.',
		image: '/images/white-party.webp',
		alt: 'Concept illustration of friends dressed in white at a social gathering',
		label: 'Make an occasion of it',
	},
	{
		number: '04',
		title: 'Coastal Adventures',
		description: 'From days on the water to spontaneous coastal adventures, discover new experiences with great people.',
		image: '/images/coastal-adventures-boat.webp',
		alt: 'Friends enjoying a sunset boat outing on the Emerald Coast — conceptual image',
		label: 'Boat days. Crab Island. Unforgettable weekends.',
	},
]

const steps = [
	['Join the community', 'Connect with Elevate Destin on Instagram and become part of the conversation.'],
	['Hear about upcoming gatherings', 'Get details as new social experiences are announced.'],
	['Show up and connect', 'Meet new people, enjoy the experience, and start building genuine friendships.'],
]

const faqs = [
	['Is this a dating group?', "No. Elevate Destin is centered on friendships, community, and social experiences — not matchmaking. It's a welcoming place to meet new people naturally."],
	['Is Elevate Destin for men and women?', "Yes. It's a mixed social community for adults who enjoy connecting with others and trying new experiences."],
	['Where will events take place?', 'Experiences will be centered around Destin, 30A, and nearby Emerald Coast communities. Specific locations will be shared when gatherings are announced.'],
	['How do I hear about events?', 'Join the Instagram community to stay in the loop about upcoming opportunities to get together.'],
	['Do events cost anything?', `Our first event, ${EVENT.name}, is free and invite only. Just DM “${EVENT.keyword}” to get on the list. If a future event has a cost, we’ll share it up front before you decide to attend.`],
	['Can I come to an event alone?', 'Yes, and plenty of people will. Our events are built for meeting new people, so coming solo is completely normal.'],
]

function JoinButton({ children = 'Join the Community', variant = 'dark', className = '' }) {
	const classes = `button button--${variant} ${className}`
	if (!INSTAGRAM_GROUP_INVITE_URL) {
		return <button className={classes} type="button" disabled title="The invitation link is coming soon">{children}<ArrowRight size={17} aria-hidden="true" /></button>
	}
	return (
		<a className={classes} href={INSTAGRAM_GROUP_INVITE_URL} target="_blank" rel="noopener noreferrer" onClick={() => {
			if (typeof window.gtag === 'function') window.gtag('event', 'join_click')
		}}>
			{children}<ArrowRight size={17} aria-hidden="true" />
		</a>
	)
}

function App() {
	return (
		<>
			<a className="announce" href={EVENT_PAGE_URL}><strong>{EVENT.name}</strong> · {EVENT.tagline}<em className="announce__extra"> · Free & invite only</em><span>Get the details →</span></a>
			<header className="site-header" id="top">
				<div className="header-inner wrap">
					<Brand />
					<nav className="desktop-nav" aria-label="Main navigation">
						<a href={EVENT_PAGE_URL}>{EVENT.name}</a><a href="#experience">The Experience</a><a href="#how-it-works">How It Works</a><a href="#faq">FAQ</a>
					</nav>
					<JoinButton className="header-cta" />
					<a className="mobile-nav-link" href="#experience">Explore <ArrowDown size={14} aria-hidden="true" /></a>
				</div>
			</header>

			<main>
				<section className="hero hero--event" aria-labelledby="hero-title">
					{/* Featured event hero: swap back to the evergreen hero after The White Social. */}
					<img className="hero__image" src="/images/white-party.webp" alt="Concept illustration of friends dressed in white laughing together at an evening party" fetchPriority="high" />
					<div className="hero__shade" />
					<div className="hero__content wrap">
						<div className="hero__copy">
							<p className="eyebrow eyebrow--light"><span /> OUR FIRST EVENT · {EVENT.when.toUpperCase()}</p>
							<h1 id="hero-title">{EVENT.name}</h1>
							<p className="ws-script">{EVENT.tagline}</p>
							<p className="hero__description">An all-white holiday night out in Destin. Meet new people, get professional photos, and help local kids this season. Free and invite only.</p>
							<div className="hero__actions"><DmButton variant="light" event="dm_white_click_home" /><a className="text-link text-link--light" href={EVENT_PAGE_URL}>See the details <ArrowRight size={16} aria-hidden="true" /></a></div>
							<p className="hero__micro">Elevate Destin is a social community for men and women on the Emerald Coast. Good people. Better plans.</p>
						</div>
					</div>
					<div className="hero__bottom wrap"><span>GOOD PEOPLE. BETTER PLANS.</span><span>DESTIN · 30A · THE EMERALD COAST</span></div>
				</section>

				<section className="upnext section-pad" aria-labelledby="upnext-title">
					<div className="wrap upnext__grid">
						<div>
							<p className="eyebrow"><span /> UP NEXT</p>
							<h2 id="upnext-title">Dress in white.<br /><em>Do some good.</em></h2>
							<p className="upnext__lede">{EVENT.name} is our first gathering: a dressed-up holiday social with a purpose. Come solo or bring friends. We’ll handle the introductions.</p>
							<ul className="upnext__pillars">
								{EVENT_PILLARS.map(({ icon, title, text }) => { const Icon = PILLAR_ICONS[icon]; return <li key={title}><Icon size={28} strokeWidth={1.5} aria-hidden="true" /><div><strong>{title}</strong><span>{text}</span></div></li> })}
							</ul>
							<div className="upnext__actions"><DmButton event="dm_white_click_upnext" /><a className="text-link" href={EVENT_PAGE_URL}>Event details <ArrowRight size={16} aria-hidden="true" /></a></div>
						</div>
						<a className="upnext__flyer" href={EVENT_PAGE_URL} aria-label={`${EVENT.name} event details`}><img src="/images/white-social-invite.webp" alt={`${EVENT.name} flyer: ${EVENT.tagline}`} loading="lazy" width="1199" height="1312" /></a>
					</div>
				</section>

				<section className="intro section-pad" id="experience">
					<div className="wrap intro__grid">
						<div><p className="eyebrow"><span /> MORE THAN ANOTHER GROUP CHAT</p><h2>Your next favorite<br /><em>people are out there.</em></h2></div>
						<div className="intro__body"><p>Whether you're new to the area, expanding your circle, or simply ready to try something different, Elevate Destin is about making it easier to connect in real life. Think interesting people, beautiful settings, and the kind of gatherings you actually look forward to.</p><p className="intro__signature">A little elevated. Completely approachable.<br />Always about the people.</p></div>
					</div>
				</section>

				<section className="experiences section-pad" aria-labelledby="experiences-title">
					<div className="wrap">
						<div className="section-heading"><div><p className="eyebrow"><span /> THE EXPERIENCE</p><h2 id="experiences-title">Your social calendar<br /><em>just got interesting.</em></h2></div><p>From casual nights out to memorable private gatherings, we're creating more ways to meet people and make the most of life here.</p></div>
						<div className="experience-grid">
							{experiences.map((experience) => <article className="experience-card" key={experience.number}>
								<div className="experience-card__image"><img src={experience.image} alt={experience.alt} loading="lazy" /><span>{experience.label}</span></div>
								<div className="experience-card__title"><span>{experience.number} /</span><h3>{experience.title}</h3></div>
								<p>{experience.description}</p>
							</article>)}
						</div>
						<p className="image-note">Concept imagery of experiences we're planning. First up: <a href={EVENT_PAGE_URL}><u>{EVENT.name}</u></a>.</p>
					</div>
				</section>

				<section className="how section-pad" id="how-it-works">
					<div className="wrap how__grid"><div className="how__intro"><p className="eyebrow eyebrow--light"><span /> IT STARTS WITH AN INVITATION</p><h2>A great social life <em>shouldn't be complicated.</em></h2><p>Good things start with showing up.</p><JoinButton variant="light" /></div>
						<div className="steps">{steps.map(([title, description], index) => <div className="step" key={title}><span className="step__number">0{index + 1}</span><div><h3>{title}</h3><p>{description}</p></div><ArrowRight className="step__arrow" size={19} aria-hidden="true" /></div>)}</div>
					</div>
				</section>

				<section className="founding section-pad"><div className="wrap founding__inner"><div className="founding__mark" aria-hidden="true">E<span>✳</span>D</div><p className="eyebrow"><span /> A NOTE FROM ELEVATE DESTIN</p><h2>Be part of what <em>we're creating.</em></h2><p className="founding__description">Elevate Destin is growing from the ground up. If you're looking for more connection, more experiences, and more reasons to get out and enjoy the Emerald Coast, we'd love to have you join us.</p><JoinButton>Get Invited</JoinButton><p className="founding__micro">Our first gathering, <a href={EVENT_PAGE_URL}><u>{EVENT.name}</u></a>, is happening {EVENT.when.toLowerCase()}.</p></div></section>

				<section className="faq section-pad" id="faq"><div className="wrap faq__grid"><div><p className="eyebrow"><span /> THE DETAILS</p><h2>A few things<br /><em>you might ask.</em></h2><p className="faq__intro">Everything starts with a little conversation.</p></div><div className="faq__list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<Plus size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

				<section className="closing"><div className="wrap closing__inner"><p className="eyebrow eyebrow--light"><span /> YOUR INVITATION IS HERE</p><h2>Your next great connection <em>starts here.</em></h2><p>More friendships. More experiences. More reasons to love where you live.</p><JoinButton variant="light">Join Elevate Destin</JoinButton></div></section>
			</main>
			<footer className="footer"><div className="wrap footer__inner"><Brand light /><p>Elevate Destin · Destin & the Emerald Coast</p><span>© 2026 Elevate Destin</span><a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="Elevate Destin on Instagram"><Instagram size={19} aria-hidden="true" /></a></div></footer>
			<div className="mobile-join"><DmButton event="dm_white_click_sticky" /></div>
		</>
	)
}

createRoot(document.getElementById('root')).render(<App />)