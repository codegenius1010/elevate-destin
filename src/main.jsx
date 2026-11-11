import React from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowRight, Instagram, Plus } from 'lucide-react'
import './styles.css'
import './refresh.css'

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
	['Do events cost anything?', 'Any event-specific cost, if applicable, will be communicated before you decide to attend.'],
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

function Brand({ light = false }) {
	return <a className={`brand ${light ? 'brand--light' : ''}`} href="#top" aria-label="Elevate Destin home"><img src={light ? '/images/logo-dark.svg' : '/images/logo-light.svg'} alt="" width="920" height="190" /></a>
}

function App() {
	return (
		<>
			<header className="site-header" id="top">
				<div className="header-inner wrap">
					<Brand />
					<nav className="desktop-nav" aria-label="Main navigation">
						<a href="#experience">The Experience</a><a href="#how-it-works">How It Works</a><a href="#faq">FAQ</a>
					</nav>
					<JoinButton className="header-cta" />
					<a className="mobile-nav-link" href="#experience">Explore <ArrowDown size={14} aria-hidden="true" /></a>
				</div>
			</header>

			<main>
				<section className="hero" aria-labelledby="hero-title">
					{/* Replace concept imagery with genuine event photography when available. */}
					<img className="hero__image" src="/images/hero-social.webp" alt="Concept illustration of friends socializing at a rooftop gathering overlooking a marina" fetchPriority="high" />
					<div className="hero__shade" />
					<div className="hero__content wrap">
						<div className="hero__copy">
							<p className="eyebrow eyebrow--light"><span /> DESTIN · 30A · THE EMERALD COAST</p>
							<h1 id="hero-title">Good people.<br /><em>Better plans.</em></h1>
							<p className="hero__description">Meet new people. Make real friends. Find your next favorite night out. Elevate Destin brings together good company and memorable experiences across the Emerald Coast.</p>
							<div className="hero__actions"><JoinButton variant="light" /><a className="text-link text-link--light" href="#experience">Explore the Experience <ArrowDown size={16} aria-hidden="true" /></a></div>
							<p className="hero__micro">A welcoming social community for men and women who love getting out and making connections.</p>
							{!INSTAGRAM_GROUP_INVITE_URL && <p className="invite-notice invite-notice--light">Community invitation coming soon.</p>}
						</div>
					</div>
					<div className="hero__bottom wrap"><span>GOOD PEOPLE. GOOD PLACES.</span><span>THE EMERALD COAST, FLORIDA</span></div>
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
						<p className="image-note">Concept imagery and experiences we're exploring, not scheduled events.</p>
					</div>
				</section>

				<section className="how section-pad" id="how-it-works">
					<div className="wrap how__grid"><div className="how__intro"><p className="eyebrow eyebrow--light"><span /> IT STARTS WITH AN INVITATION</p><h2>A great social life <em>shouldn't be complicated.</em></h2><p>Good things start with showing up.</p><JoinButton variant="light" /></div>
						<div className="steps">{steps.map(([title, description], index) => <div className="step" key={title}><span className="step__number">0{index + 1}</span><div><h3>{title}</h3><p>{description}</p></div><ArrowRight className="step__arrow" size={19} aria-hidden="true" /></div>)}</div>
					</div>
				</section>

				<section className="founding section-pad"><div className="wrap founding__inner"><div className="founding__mark" aria-hidden="true">E<span>✳</span>D</div><p className="eyebrow"><span /> A NOTE FROM ELEVATE DESTIN</p><h2>Be part of what <em>we're creating.</em></h2><p className="founding__description">Elevate Destin is growing from the ground up. If you're looking for more connection, more experiences, and more reasons to get out and enjoy the Emerald Coast, we'd love to have you join us.</p><JoinButton>Get Invited</JoinButton><p className="founding__micro">We're building our first gatherings now. Details will be shared with the community.</p></div></section>

				<section className="faq section-pad" id="faq"><div className="wrap faq__grid"><div><p className="eyebrow"><span /> THE DETAILS</p><h2>A few things<br /><em>you might ask.</em></h2><p className="faq__intro">Everything starts with a little conversation.</p></div><div className="faq__list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<Plus size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

				<section className="closing"><div className="wrap closing__inner"><p className="eyebrow eyebrow--light"><span /> YOUR INVITATION IS HERE</p><h2>Your next great connection <em>starts here.</em></h2><p>More friendships. More experiences. More reasons to love where you live.</p><JoinButton variant="light">Join Elevate Destin</JoinButton></div></section>
			</main>
			<footer className="footer"><div className="wrap footer__inner"><Brand light /><p>Elevate Destin · Destin & the Emerald Coast</p><span>© 2026 Elevate Destin</span><Instagram size={19} aria-hidden="true" /></div></footer>
			<div className="mobile-join"><JoinButton variant="dark" />{!INSTAGRAM_GROUP_INVITE_URL && <span>Invitation coming soon</span>}</div>
		</>
	)
}

createRoot(document.getElementById('root')).render(<App />)