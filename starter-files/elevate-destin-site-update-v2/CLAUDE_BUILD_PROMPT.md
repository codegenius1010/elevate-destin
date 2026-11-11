# Elevate Destin — Claude / VS Code Landing Page Build Brief

Build a polished, production-quality, **mobile-first, one-page landing page** for **Elevate Destin**, a growing, upscale-but-approachable social community for men and women in Destin, 30A, and the surrounding Emerald Coast. Its purpose is to convert Instagram ad visitors into members of an Instagram community group.

## Brand strategy

- Positioning: a curated-feeling local social community centered on friendships, great company, and memorable experiences — **not** a dating service, nightclub promotion, or women-only group.
- Mood: fashionable, young, social, nightlife-adjacent, playful confidence. Elevated but not formal or exclusive in a snobbish sense. A stylish social scene, not a resort brochure.
- Audience: local adults interested in broadening their social circle and participating in social gatherings.
- Primary conversion: click to open a real Instagram group invitation link. Do not force visitors to complete a form first.
- CTA throughout: **Join the Community**. Add a clear secondary CTA to scroll to experiences.
- **Important:** The supplied images are AI-generated **concept images**, not documentation of real Elevate Destin gatherings. Do not label them as past events or testimonials. Do not invent member counts, prior event history, affiliations, RSVP totals, reviews, or confirmed future dates.

## Technology

Use the existing project stack if present. Otherwise, scaffold with Vite + React + Tailwind CSS. Build semantic, accessible HTML; responsive for 375px mobile through desktop; tasteful microinteractions; fast load; minimal dependencies. Use the local images included in `public/images/`.

Create a single editable config constant for `INSTAGRAM_GROUP_INVITE_URL`. Until the real link is supplied, make the placeholder obvious for development and do not publish a dead CTA. Use the same real link for all primary CTAs. Add a lightweight `join_click` analytics event if analytics are configured; don't count a click as a completed group membership.

SEO title: **Elevate Destin | A Better Social Circle on the Emerald Coast**
Meta description: **Meet new people, make genuine connections, and discover elevated social experiences in Destin, 30A, and the Emerald Coast. Join the Elevate Destin community.**

## Visual system — UPDATED CREATIVE DIRECTION (supersedes original coastal-luxury styling)

**The first Claude draft already exists. MODIFY the existing project in place; do not scaffold or rewrite unrelated working code.** The current version feels too formal and beachy relative to the youthful Instagram video ads. Shift toward **modern social club / rooftop after-dark / cool local scene**. The destination is Destin, but the website should not look like a beach resort, wedding venue, or luxury real-estate brochure.

- Palette: near-black ink `#101218`, warm off-white `#F5F2ED`, vivid coral `#FF6655` as a restrained CTA accent, soft lilac `#C7B9F8` as a secondary highlight. Avoid teal, champagne/gold, and beachy aqua as primary brand colors.
- Typography: bold, confident sans-serif display (e.g., Space Grotesk or Sora) with Inter/Manrope for body. Replace delicate serif headlines and excessive letterspacing. Keep text conversational and short.
- Art direction: candid laughter, fashionable mixed-gender friend groups, lively evening lighting, drinks, music, rooftop/patio/house social scenes. Age presentation should feel primarily 20s–30s, without implying a strict age limit.
- Design: immersive full-bleed hero, strong editorial cropping, asymmetric image grids, oversized punchy headlines, restrained animations, pill CTA, rounded cards. Not overly glossy or nightclub/party promoter sleazy.
- Hero overlay: dark gradient so copy is legible; on mobile center the social energy and keep faces unobstructed.
- Brand promise: friendships, a better social circle, real-world experiences. Do NOT reposition as a dating app, singles event, or women-only club.
- CTA label: **Join the Community**; optional supporting line: **Good people. Better plans.**

## New image assets — use these in the EXISTING site

All images are **AI-generated mood/concept imagery**, not real Elevate Destin events. Never claim the people depicted are actual members or that these are photos of past parties. Replace with consented real event imagery when available.

1. `/images/hero-social.webp` — **NEW PRIMARY HERO**, vibrant rooftop/marina social scene at golden hour; replace `/images/hero-sunset.webp` as the main hero.
2. `/images/private-house-party.webp` — **NEW PRIVATE SOCIALS CARD**, relaxed but stylish gathering at a home patio, string lights, conversation.
3. `/images/white-party.webp` — **NEW THEMED EVENTS CARD**, contemporary all-white social event with a mixed group of friends.
4. Keep any existing social-cocktails and beach-gathering imagery only where it complements the new art direction; avoid repeating a beach sunset in multiple sections.

Use responsive `object-position` settings to preserve subjects' faces. Hero eager-load; below-the-fold images lazy-load; use alt text describing the depicted scene without asserting a real event.

## Page structure and **final website copy**

### 1. Navigation

Logo text: **ELEVATE DESTIN**
Links: **The Experience**, **How It Works**, **FAQ**
Right CTA: **Join the Community**

### 2. Hero — full-width energetic social image

Eyebrow: **DESTIN · 30A · THE EMERALD COAST**

H1: **Good people. Better plans.**

Paragraph: **Meet new people. Make real friends. Find your next favorite night out. Elevate Destin brings together good company and memorable experiences across the Emerald Coast.**

Primary CTA: **Join the Community**

Secondary CTA: **Explore the Experience**

Microcopy: **A welcoming social community for men and women who love getting out and making connections.**

### 3. Introduction — The Experience

Eyebrow: **MORE THAN ANOTHER GROUP CHAT**

H2: **Your next favorite people are out there.**

Body: **Whether you're new to the area, expanding your circle, or simply ready to try something different, Elevate Destin is about making it easier to connect in real life. Think interesting people, beautiful settings, and the kind of gatherings you actually look forward to.**

Secondary body: **A little elevated. Completely approachable. Always about the people.**

### 4. Experience categories — UPDATED to four high-impact visual cards

Section heading: **Your social calendar just got interesting.**

Intro: **From casual nights out to memorable private gatherings, we're creating more ways to meet people and make the most of life here.** These are examples of experiences we're exploring, not confirmed scheduled events.

- **Sunset Socials** — **Good drinks, good views, even better company.** Use the new hero-social image only if it is not duplicated immediately above; otherwise use an existing complementary photo.
- **Private House Parties** — **Intimate, invitation-only gatherings with great music, relaxed conversation, and a little extra atmosphere.** Use `/images/private-house-party.webp`. This is a prospective format, not a promise of access to a particular home.
- **Themed Experiences** — **White parties, dressed-up nights, and events worth putting on your calendar.** Use `/images/white-party.webp`.
- **Coastal Adventures** — **Beach nights, boat days, and spontaneous local plans.** Use an existing complementary coastal photo if available.

Arrange as a bold, responsive 2×2 editorial card grid on desktop, one card per row on mobile. Prefer photography over generic icons. Avoid promising that any event is booked or scheduled.

### 5. How it works

Eyebrow: **IT STARTS WITH AN INVITATION**

H2: **A great social life shouldn't be complicated.**

1. **Join the community** — **Connect with Elevate Destin on Instagram and become part of the conversation.**
2. **Hear about upcoming gatherings** — **Get details as new social experiences are announced.**
3. **Show up and connect** — **Meet new people, enjoy the experience, and start building genuine friendships.**

CTA: **Join the Community**

### 6. Founding community invitation

H2: **Be part of what we're creating.**

Paragraph: **Elevate Destin is growing from the ground up. If you're looking for more connection, more experiences, and more reasons to get out and enjoy the Emerald Coast, we'd love to have you join us.**

CTA: **Get Invited** (same Instagram invite link)

Microcopy: **We're building our first gatherings now. Details will be shared with the community.**

### 7. FAQ

**Is this a dating group?**  
**No. Elevate Destin is centered on friendships, community, and social experiences — not matchmaking. It's a welcoming place to meet new people naturally.**

**Is Elevate Destin for men and women?**  
**Yes. It's a mixed social community for adults who enjoy connecting with others and trying new experiences.**

**Where will events take place?**  
**Experiences will be centered around Destin, 30A, and nearby Emerald Coast communities. Specific locations will be shared when gatherings are announced.**

**How do I hear about events?**  
**Join the Instagram community to stay in the loop about upcoming opportunities to get together.**

**Do events cost anything?**  
**Any event-specific cost, if applicable, will be communicated before you decide to attend.**

### 8. Closing CTA / Footer

H2: **Your next great connection starts here.**

Paragraph: **More friendships. More experiences. More reasons to love where you live.**

CTA: **Join Elevate Destin**

Footer text: **Elevate Destin · Destin & the Emerald Coast**

Footer copyright: **© 2026 Elevate Destin**

## Conversion and implementation requirements

- Keep CTAs visible above the fold and after key sections. Don't force registration or a lengthy form.
- On mobile, make hero text readable and CTA prominent. Design for visitors arriving from Instagram in-app browser.
- Smooth anchor scrolling for supporting navigation; respect reduced-motion preferences.
- Accessible focus states, readable contrast, keyboard navigation, alt text, logical heading order.
- Do not add fake testimonials, scarcity countdowns, fabricated event dates, or misleading members-only claims.
- Add helpful comments indicating where to insert the actual Instagram group invitation URL and where to replace concept images with genuine event photos later.
- Provide concise run commands and a short list of the values I must supply before publishing.

**Update the already-built landing page** rather than generating a fresh project. Implement the new art direction, updated hero copy, and four experience cards. Preserve existing working navigation, Instagram invitation URL configuration, analytics, and responsive behavior. Provide a concise list of changed files and any placeholders requiring confirmation.


## V2 UPDATE — Coastal Adventures boat image (latest instruction; overrides earlier image choices)

This is an incremental update to the existing Claude-built site. Do not rebuild from scratch. Preserve the existing responsive layout, other three experience images, navigation, Instagram invitation URLs, analytics, and working interactions.

- Replace ONLY the Coastal Adventures card image with `/images/coastal-adventures-boat.webp`.
- The photo is AI-generated concept imagery of friends on a boat at sunset; do not claim it depicts an actual Elevate Destin outing or that a specific boat trip is scheduled.
- Update the Coastal Adventures card text to:
  - **Title:** Coastal Adventures
  - **Tagline:** Boat days. Crab Island. Unforgettable weekends.
  - **Description:** From days on the water to spontaneous coastal adventures, discover new experiences with great people.
- Keep the card's current aspect ratio and border radius; use `object-fit: cover` and tune `object-position` for mobile so the people and boating context remain visible.
- Include descriptive alt text: `Friends enjoying a sunset boat outing on the Emerald Coast — conceptual image`.
- Verify the four experience cards now feel visually distinct: sunset socials, private house parties, themed events, and boating adventures.
- If the site has a separate image data array, update that array instead of adding duplicate cards.
- Check image loading and responsive crops at 375px and desktop widths.
