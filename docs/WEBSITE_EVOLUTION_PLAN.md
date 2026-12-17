# Elevate Destin: Website Evolution Plan

Last updated: 2026-12-17

## 1. Audit of the existing application

| Area | Finding |
|---|---|
| Framework | Vite 6 + React 19, plain JSX. Multi-page build with two HTML entries: `index.html` (home) and `white-social/index.html`. |
| Styling | Tailwind v4 via `@tailwindcss/vite`, used only for its reset (preflight). All visual styling is hand-written CSS in three cascading files (`styles.css` → `refresh.css` → `event.css`), with later files overriding earlier ones. |
| Brand system | Near-black `#101218`, warm off-white `#F5F2ED`, coral `#FF6655`, lilac `#C7B9F8`. Space Grotesk headings, Manrope body. SVG wordmark and ED monogram in `public/images/`. |
| Rendering | Client-side only. Crawlers and link-preview bots receive an empty `<div id="root">`; titles and descriptions were set statically per HTML file. |
| Routing | One file per page. No router. |
| Integrations | Instagram group invite URL (`https://ig.me/j/ENzCLTbCvCcuTiFY/`), Instagram DM link (`ig.me/m/elevatedestin`), and `gtag` event hooks (`join_click`, `dm_white_click*`, `event_share`). **No analytics script is loaded**, so those hooks currently never fire. |
| Backend / forms | None. |
| Linting / tests | None configured. |
| Deployment | No host configuration in the repository. `dist/` is the build output and is git-ignored. |
| SEO | Unique title and description per page, partial Open Graph, no canonical URLs, no sitemap, no robots file, no structured data. |
| Media | AI-generated concept imagery in `public/images/` (correctly labeled as concept art on the old homepage). Real White Social photography and video exist outside the repo, in the user's `Images/White Social/Ready` folder. |
| Git | Branch `white-social-event`, clean working tree at the start. |

### Assets supplied for The White Social

- 45 photographer-edited JPEGs (`Elevate_White_Party_2026-01…45.jpg`), 2048px on the long edge, 0.5–0.9 MB each. They contain Lightroom/Photoshop metadata but no GPS block. Metadata is stripped during processing anyway.
- `Dancing_White_Party_2026.mp4`: 11 s, 1080×1920, HEVC at 120 fps, 14.8 MB. It needs transcoding to H.264 for browser compatibility and size.
- `VID_20261216_093031_619.mp4`: a 32 s edited highlight reel, 536×954 H.264, 5.2 MB.
- **Not supplied:** photos of the toy delivery to the Emerald Coast Children's Advocacy Center, sponsor logos and names, and DJ social handles. Photos #06 and #07 show the toy-drive collection at the event.

## 2. Architectural decisions

1. **Stay on Vite + React. Add build-time prerendering.** A small static-site-generation step (`scripts/prerender.mjs`) renders every published route to real HTML with its own title, description, canonical URL, Open Graph tags, and JSON-LD, then the client hydrates it. This gives crawlers full content without a framework migration.
2. **One application, path-based routing.** `src/routes.jsx` maps URLs to page components. Navigation uses ordinary links (each page is a static HTML file), so there's no client router dependency.
3. **Typed content modules instead of a CMS.** Content lives in `src/content/*.js`, is checked by `src/content/schema.js` at build time and in tests, and supports `draft`/`published` status. No database or paid CMS.
4. **A media manifest with an approval gate.** `src/content/media/*.js` holds the editorial data for each asset: alt text, caption, credit, order, featured flag, and approval. `scripts/process-media.mjs` outputs only approved assets to `public/media`, as metadata-stripped responsive WebP files with recorded dimensions, so nothing unapproved is ever deployed.
5. **Privacy by schema.** Private-location events cannot hold an address; validation fails the build if one is added.
6. **Forms post to a configurable endpoint** (`VITE_FORM_ENDPOINT`: Formspree, Web3Forms, or a custom endpoint). When no endpoint is configured, forms say so plainly and offer the Instagram DM route. Success is never simulated.
7. **Analytics are opt-in by configuration.** GA4 loads only when `VITE_GA_MEASUREMENT_ID` is set, and never when the browser sends Global Privacy Control. Existing event names (`join_click`) are preserved.
8. **Existing URLs are preserved.** `/white-social/` becomes a redirect to `/events/white-social-2026/`, using a prerendered meta-refresh plus canonical tag that works on any static host, and a `_redirects` rule for Netlify or Cloudflare Pages.

## 3. Phased implementation

### Phase 1: Credibility and community (implemented)
- [x] Audit the application (this document)
- [x] Prerendering, routing, content architecture, and schema validation
- [x] New navigation (desktop and accessible mobile menu) with Join the Community as the primary CTA
- [x] Homepage redesign, sections A–I
- [x] Event system: `/events`, `/events/white-social-2026`, `/events/new-years-eve-2026`
- [x] White Social recap with responsive gallery and accessible lightbox
- [x] Media pipeline, manifest, and optimized photos and video
- [x] Community impact section
- [x] Instagram community funnel preserved

### Phase 2: Podcast launch (foundation implemented)
- [x] `/podcast` landing page, in its coming-soon state
- [x] `/podcast/become-a-guest` application form
- [x] Episode schema and `/podcast/[slug]` template (generated once episodes are published)
- [x] Business spotlight architecture: `/local-spotlight` and `/local-spotlight/[slug]`

### Phase 3: Business monetization (implemented, pending integrations)
- [x] `/business` landing page with reusable service components
- [x] Consultation inquiry form
- [x] `/partners` page with a shared inquiry form
- [x] Conversion tracking and UTM capture
- [ ] Connect a form endpoint (needs an account; see `LAUNCH_CHECKLIST.md`)
- [ ] Add a GA4 measurement ID

### Phase 4: Content and growth (ongoing)
- [ ] Publish business profiles as interviews happen
- [ ] Publish podcast episodes and link them to business profiles
- [ ] Add dedicated service pages as offerings are finalized
- [ ] Add sponsors once their details and approval are documented
- [ ] Expand internal linking and local content

### Phase 5: Elevate Date Nights (public foundation implemented; booking not live)
- [x] Fourth division in the navigation, homepage division grid, and Date Nights feature (Join the Community stays primary)
- [x] `/date-nights/` landing page and package pages for Fire & Ice, Signature Evening, and Boudoir Night (with collections)
- [x] `/date-nights/book/` priority list form (`date-nights` segment); gift-card, Valentine's, and guide templates gated by status
- [x] Public catalog with schema checks that block private keys, live packages without approved amenities, and campaign sales
- [x] Booking engine in `server/date-nights/` with tests: DST-safe slots, single resource, 45-minute reset, quiet hours, holds, verified webhooks, statuses, cancellation, damage authorization, gift cards, campaign counts, reporting
- [x] Launch gates (`ops/launch-readiness.json`) enforced at build time
- [ ] Owner decisions: Boudoir Night length, Keepsake and Extra Hour timing, Thursday, backend and payment processor
- [ ] All 13 launch gates confirmed, then backend, admin, waivers, and payments built and tested
- [ ] Explicit authorization to enable live booking

See `DATE_NIGHT_EXPERIENCE_PLAN.md` and the other `DATE_NIGHT_*` docs.


- A database-backed directory, user accounts, or a paid CMS
- Ticketing or RSVP collection (Instagram remains the RSVP channel)
- Publishing prices for business services
