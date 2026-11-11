# Elevate Destin — Website Update V3: Typography + Logo

## IMPORTANT: Patch the existing Claude-built website; do not rebuild

This update builds on the V2 social-club direction and preserves the working Instagram join URL, analytics, responsive layout, all four experience cards, and the **boat-day Coastal Adventures** image. Do not replace the new social imagery with beach-resort photos. Use existing project conventions and CSS architecture.

## 1. Readability audit and typography scale

The site feels too small in several sections. Inspect **every** section at 375px, 390px, 768px, 1280px, and 1440px viewport widths. Fix overly small body text, card copy, navigation, FAQ, footer, and microcopy. Maintain clear hierarchy and avoid forcing all text to the same size.

Suggested responsive type scale (adjust to fit actual copy):

| Element | Mobile | Desktop | Notes |
|---|---|---|---|
| Hero H1 | clamp(2.6rem, 10vw, 3.3rem) | clamp(3.8rem, 6vw, 5.8rem) | strong, tight line height ~1.02–1.1 |
| Section H2 | 2rem | 2.7–3.5rem | line height ~1.12 |
| Card titles | 1.45rem | 1.65rem | line height ~1.2 |
| Main body | 1.0625rem (17px) | 1.125rem (18px) | line height 1.55–1.7 |
| Hero supporting paragraph | 1.125rem | 1.25rem | line height ~1.5 |
| Card descriptions | 1rem (16px) | 1.0625rem (17px) | do not go below 16px |
| Navigation | 0.9375rem (15px) | 1rem (16px) | legible on desktop |
| Buttons | 1rem (16px) | 1.0625rem (17px) | min 44px tall, prefer 48–52px |
| FAQ answer | 1.0625rem | 1.125rem | comfortable reading |
| Eyebrows / metadata | 0.8125rem (13px) | 0.875rem (14px) | rare exception to 16px floor |
| Footer | 0.9375rem (15px) | 1rem (16px) | links should be easy to tap |

Use `clamp()` and responsive design rather than fixed huge sizes. Keep paragraph measure about 55–70 characters. Ensure headings do not collide with buttons or crop at 320–375px. Add comfortable vertical spacing: ~64–80px mobile sections, ~96–128px desktop, but follow the existing design rhythm. Avoid low-contrast gray text on photos or dark panels. WCAG AA target: 4.5:1 for normal text, 3:1 for large text. Do not shrink fonts to solve overflow; adjust width, wrapping, and layout first.

## 2. New logo assets

Four SVG files and four PNG fallbacks are included in `public/images/`:
- `logo-dark.svg` / `.png`: white lettering, coral accent; use on near-black header/background
- `logo-light.svg` / `.png`: dark lettering, coral accent; use on light background
- `icon-dark.svg` / `.png`: square ED mark on dark ground, suitable for favicon/social avatar
- `icon-light.svg` / `.png`: square ED mark on light ground

**Brand direction:** clean geometric ED monogram with a diagonal coral energy stroke and a bold ELEVATE DESTIN wordmark. Modern, young, social, not nautical. Logo art is original vector artwork. Use SVG by default for sharpness; PNG as fallback if needed. Do not recreate the logo with text alone or add a palm tree/anchor.

Replace existing navbar text-only branding with the SVG wordmark, preserving the home link and accessible label `Elevate Destin home`. Set an appropriate display width (~190–230px desktop, ~155–190px mobile) and proportional height. Check the logo is readable and does not dominate mobile navigation. Use the icon for favicon if appropriate; add browser tab title if absent. Do not stretch SVG.

**Technical note:** the SVG uses system sans-serif text for the wordmark. For guaranteed pixel-identical rendering across machines, use the included PNG wordmark fallback or convert the SVG text to outlines in a vector editor later.

## 3. Preserve existing visual direction

Keep near-black `#101218`, off-white `#F5F2ED`, coral `#FF6655`, lilac `#C7B9F8`; keep contemporary sans typography (Space Grotesk/Sora + Inter/Manrope if already loaded). Do not introduce gold, teal, palms, or traditional resort styling. Retain all existing copy unless a minor adjustment improves readability. Keep the boat-trip image for Coastal Adventures (`/images/coastal-adventures-boat.webp`), and keep house-party and themed-event cards.

## 4. QA / acceptance checklist

- Navbar logo displays sharply on dark and light backgrounds; no broken image links
- Body and card text comfortably legible on a phone, without zooming
- Hero H1 and section titles remain prominent and do not overflow
- Buttons and Instagram CTA are visible and tap-friendly
- All four experience cards still work; Coastal Adventures uses boat image
- Instagram join links still point to the existing configured invite URL
- No invented event claims, testimonials, or member counts
- No regressions in mobile menu, navigation, or page speed
- Provide a brief summary of actual files changed
