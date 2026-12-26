# Elevate Destin

The website for Elevate Destin, a community, media, and business platform on the Emerald Coast. It has four divisions: Social Events, Date Nights, Media (podcast and local spotlight), and Business.

It is a static site, built with Vite and React. Every page is prerendered to plain HTML at build time, so it loads fast, works without JavaScript, and can be hosted on any static host (Netlify, Cloudflare Pages, Vercel, S3, and others).

## Quick start

```sh
npm install
npm run dev        # local dev server at http://localhost:5173
npm run build      # production build to dist/ (validates content, prerenders every route)
npm test           # content, booking-engine, and built-site checks (run after a build)
npm run check      # build + test
npm run preview    # serve dist/ locally
```

You need Node 20 or newer. The media script also needs `ffmpeg` on your PATH, but only to process video.

## Where things live

| Path | What it is |
| --- | --- |
| `src/content/` | **All site content**: events, podcast, businesses, services, Date Nights, forms, and site settings. Edit these files to change the site. |
| `src/content/blog/posts/` | Blog articles in markdown, compiled by `scripts/build-blog.mjs`. See [docs/BLOG_GUIDE.md](docs/BLOG_GUIDE.md). |
| `seo/` | The researched keyword plan and the blog writer's config (brand facts, voice, hard rules). |
| `src/content/schema.js` | Content validation. The build stops on errors, such as missing alt text, an unapproved sponsor, or private data in public content. |
| `src/content/media/` | Media manifests (which photos and videos exist, and whether each is approved) and their generated outputs. |
| `src/pages/`, `src/components/` | Page templates and shared UI. |
| `src/routes.jsx` | URL → page resolution, page metadata, the sitemap list, and redirects. |
| `src/lib/` | SEO head and JSON-LD, analytics, form submission, environment variables. |
| `src/styles/site.css` | The design system (Tailwind is used only for its CSS reset). |
| `scripts/process-media.mjs` | Image and video optimization. |
| `scripts/prerender.mjs` | Build step that writes `dist/**/index.html`, `404.html`, `sitemap.xml`, and `robots.txt`. |
| `server/date-nights/` | The Date Nights booking engine: rules, holds, payments, gift cards, and reporting. It is **not** bundled into the website. |
| `server/business/`, `server/podcast/`, `api/` | The form endpoints, which deliver to GoHighLevel. See [docs/BUSINESS_AND_PODCAST_SETUP.md](docs/BUSINESS_AND_PODCAST_SETUP.md). |
| `server/integration/`, `content-store/` | Reviewed content and prices from Elevate OS. See [docs/integrations/elevate-os-contract.md](docs/integrations/elevate-os-contract.md). |
| `ops/` | **Private** owner data (launch gates and financial assumptions). Never deployed. |
| `public/media/` | Optimized, approved media served by the site. |
| `tests/` | `node:test` suites. |
| `docs/` | Plans and guides (see below). |

## Configuration

Copy `.env.example` to `.env` and fill in what you have. Every `VITE_` value is public and ships to the browser, so never put a secret in one.

- `VITE_SITE_URL`: the canonical domain.
- `VITE_GA_MEASUREMENT_ID`: enables GA4. It stays off when this is empty, and it is skipped for visitors who send Global Privacy Control or Do Not Track.
- `VITE_FORM_ENDPOINT` (with optional per-form overrides): where forms POST their JSON. **Until it is set, production pages show a contact card instead of a form.** No submission is ever faked.
- `BUILD_DATE=YYYY-MM-DD`: builds the site as if it were that date. Use it to preview when events move from upcoming to past.

## Common tasks

- **Add or update an event:** see [docs/CONTENT_MANAGEMENT_GUIDE.md](docs/CONTENT_MANAGEMENT_GUIDE.md).
- **Add photos or video:** see [docs/MEDIA_ASSET_GUIDE.md](docs/MEDIA_ASSET_GUIDE.md).
  ```sh
  npm run media -- --collection white-social-2026 --src "C:/path/to/approved/folder"
  ```
- **Write the next blog article:** ask Claude Code to use the `seo-blog` skill, or run `npm run blog:next` to see the queue. See [docs/BLOG_GUIDE.md](docs/BLOG_GUIDE.md).
- **See what's built and what's open:** [docs/PROGRESS.md](docs/PROGRESS.md).
- **Before going live:** see [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md).
- **Date Nights:** start with [docs/DATE_NIGHT_EXPERIENCE_PLAN.md](docs/DATE_NIGHT_EXPERIENCE_PLAN.md). Public booking stays off until every gate in `ops/launch-readiness.json` is confirmed. The build enforces this.

## Documentation

- [WEBSITE_EVOLUTION_PLAN.md](docs/WEBSITE_EVOLUTION_PLAN.md): audit, architecture decisions, and phases
- [CONTENT_MANAGEMENT_GUIDE.md](docs/CONTENT_MANAGEMENT_GUIDE.md): editing content, drafts, and publishing
- [MEDIA_ASSET_GUIDE.md](docs/MEDIA_ASSET_GUIDE.md): photo and video approval, processing, and credits
- [SEO_AND_ANALYTICS.md](docs/SEO_AND_ANALYTICS.md): metadata, structured data, conversion events, and UTMs
- [BLOG_GUIDE.md](docs/BLOG_GUIDE.md): the SEO blog, post format, publishing rules, and the keyword plan
- [LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md): what has to happen before deploying
- Date Nights: [EXPERIENCE_PLAN](docs/DATE_NIGHT_EXPERIENCE_PLAN.md), [BOOKING_RULES](docs/DATE_NIGHT_BOOKING_RULES.md), [MEDIA_GUIDE](docs/DATE_NIGHT_MEDIA_GUIDE.md), [OPERATIONS](docs/DATE_NIGHT_OPERATIONS.md), [LAUNCH_CHECKLIST](docs/DATE_NIGHT_LAUNCH_CHECKLIST.md)
