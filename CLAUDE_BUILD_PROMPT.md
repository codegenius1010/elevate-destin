# Elevate Destin — Claude / VS Code Landing Page Build Brief

Build a polished, production-quality, **mobile-first, one-page landing page** for **Elevate Destin**, a growing, upscale-but-approachable social community for men and women in Destin, 30A, and the surrounding Emerald Coast. Its purpose is to convert Instagram ad visitors into members of an Instagram community group.

## Brand strategy

- Positioning: a curated-feeling local social community centered on friendships, great company, and memorable experiences — **not** a dating service, nightclub promotion, or women-only group.
- Mood: coastal luxury, editorial photography, understated elegance, inviting warmth. Upscale but not pretentious.
- Audience: local adults interested in broadening their social circle and participating in social gatherings.
- Primary conversion: click to open a real Instagram group invitation link. Do not force visitors to complete a form first.
- CTA throughout: **Join the Community**. Add a clear secondary CTA to scroll to experiences.
- **Important:** The supplied images are AI-generated **concept images**, not documentation of real Elevate Destin gatherings. Do not label them as past events or testimonials. Do not invent member counts, prior event history, affiliations, RSVP totals, reviews, or confirmed future dates.

## Technology

Use the existing project stack if present. Otherwise, scaffold with Vite + React + Tailwind CSS. Build semantic, accessible HTML; responsive for 375px mobile through desktop; tasteful microinteractions; fast load; minimal dependencies. Use the local images included in `public/images/`.

Create a single editable config constant for `INSTAGRAM_GROUP_INVITE_URL`. Until the real link is supplied, make the placeholder obvious for development and do not publish a dead CTA. Use the same real link for all primary CTAs. Add a lightweight `join_click` analytics event if analytics are configured; don't count a click as a completed group membership.

SEO title: **Elevate Destin | A Better Social Circle on the Emerald Coast**
Meta description: **Meet new people, make genuine connections, and discover elevated social experiences in Destin, 30A, and the Emerald Coast. Join the Elevate Destin community.**

## Visual system

- Off-white background `#F7F5F0`; midnight navy text `#17252D`; sea-glass teal `#507477`; subtle champagne accents `#C9AB7B`.
- Use a refined editorial serif (Cormorant Garamond or Playfair Display) for headlines and a clean sans-serif (Inter or Manrope) for body text.
- Airy margins, confident typography, simple image treatments, 12–16px rounded corners where appropriate, subtle section dividers.
- Do not use flashy gold gradients, stock-looking icon clusters, fake social proof, or a crowded navigation bar.
- Keep a visible/sticky mobile **Join the Community** button without obscuring content.

## Supplied photography

1. `/images/hero-sunset.webp` — main hero background, cinematic coastal sunset with guests. Use a legibility gradient overlay behind the headline.
2. `/images/social-cocktails.webp` — social gatherings/cocktail card.
3. `/images/beach-gathering.webp` — beach gathering/experience card.

Photographs are aspirational illustrations of the kinds of settings envisioned, not promises of specific events. Give each descriptive alt text. Hero image should load eagerly; below-the-fold images should be lazy loaded.

## Page structure and **final website copy**

### 1. Navigation

Logo text: **ELEVATE DESTIN**
Links: **The Experience**, **How It Works**, **FAQ**
Right CTA: **Join the Community**

### 2. Hero — full-width coastal image

Eyebrow: **DESTIN · 30A · THE EMERALD COAST**

H1: **Good company. Great experiences. A better social circle.**

Paragraph: **Meet new people, build real friendships, and enjoy more of life on the Emerald Coast. Elevate Destin brings together people who appreciate meaningful connections and memorable experiences.**

Primary CTA: **Join the Community**

Secondary CTA: **Explore the Experience**

Microcopy: **A welcoming social community for men and women who love getting out and making connections.**

### 3. Introduction — The Experience

Eyebrow: **MORE THAN ANOTHER GROUP CHAT**

H2: **Your next favorite people are out there.**

Body: **Whether you're new to the area, expanding your circle, or simply ready to try something different, Elevate Destin is about making it easier to connect in real life. Think interesting people, beautiful settings, and the kind of gatherings you actually look forward to.**

Secondary body: **A little elevated. Completely approachable. Always about the people.**

### 4. Experience categories — three visually rich cards

Section heading: **More moments worth making.**

Intro: **We're building a community around the kinds of experiences that turn acquaintances into friends. Here are a few possibilities we're excited about.**

- **Sunset Socials** — **Unwind with great company, beautiful coastal views, and conversations that go beyond small talk.**
- **Cocktails & Dinner Gatherings** — **Discover new spots, share a table, and enjoy an effortless night out with people worth knowing.**
- **Beach Nights & Local Adventures** — **From laid-back evenings by the water to spontaneous Emerald Coast experiences, there's always more to explore together.**

Use images where supplied; the third category can use tasteful typography or a CSS-driven visual rather than duplicating the same photo. Do not imply these are already scheduled activities.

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

Build the complete page now, not just a wireframe, using the copy verbatim unless small adjustments improve mobile readability.
