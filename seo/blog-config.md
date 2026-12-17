# Blog config: Elevate Destin

Read by the `seo-blog` skill (`.claude/skills/seo-blog/SKILL.md`). Where this file and the skill differ, this file wins.
Post format and publishing: [docs/BLOG_GUIDE.md](../docs/BLOG_GUIDE.md). Keyword plan: [keyword-plan.json](keyword-plan.json).

## Business
Elevate Destin is a community, media, and business platform for Destin, 30A, and the Emerald Coast of Northwest Florida.
Tagline: "Good People. Better Connections." Four divisions:

| Division | What it is | Page |
| --- | --- | --- |
| Elevate Social | Social nights, themed parties, private gatherings, networking, community giving | `/events/` |
| Elevate Date Nights | A private spa and romantic retreat for two adults (21+) in Destin, booked by the hour | `/date-nights/` |
| Elevate Media | *Beyond the Beach* video podcast and Local Spotlight business features | `/podcast/`, `/local-spotlight/` |
| Elevate Business | Websites, social media marketing, local SEO, merchant services, AI automation, website management | `/business/` |

Check the current state in `src/content/` before you write. It changes, and the build is the source of truth:
- Events: `src/content/events.js` (upcoming and past events, e.g. `/events/new-years-eve-2026/`, `/events/white-social-2026/`).
- Date Nights: `src/content/date-nights.js`. `bookingMode` is **coming-soon**, so there is no public booking yet:
  say "join the priority list", never "book now". Packages with status other than `draft` have pages at
  `/date-nights/<slug>/` (for example `/date-nights/fire-and-ice/`, the Fire & Ice Ritual, from $299 per couple).
  Only mention amenities with `approved: true`.
- Business services: `src/content/services.js`. Merchant Services is **coming soon** (a free processing review is available now).
- Podcast: `src/content/site.js` `podcastSettings.status` is **coming-soon**: don't call the show live or cite episodes that do not exist.

## Money pages by cluster
| Cluster | Readers | Link in the body | Closing call to action (added by the page) |
| --- | --- | --- | --- |
| `date-nights` | Couples (locals and visitors) | `/date-nights/` and a relevant package page | Explore Date Nights |
| `social` | Locals, newcomers, visitors | `/events/` and a relevant event page | See upcoming events |
| `business` | Emerald Coast business owners | `/business/` (or `/business/#consultation`) | Request a free consultation |
| `community` | Locals, business owners | `/podcast/become-a-guest/`, `/local-spotlight/` | Apply to be a guest |

Other useful internal links: `/about/`, `/partners/` (sponsors and venues), other published posts at `/blog/<slug>/`.

## Audience and area
Destin, Miramar Beach, Santa Rosa Beach, 30A (Seaside, Rosemary Beach, Alys Beach, WaterColor, Grayton Beach, Seagrove),
Fort Walton Beach, Okaloosa Island, Niceville, Panama City Beach. Readers are locals and residents, visitors planning a trip,
and local business owners. Use local names, real geography, and seasonality (spring break, summer peak, quiet winter, snowbirds).

## Voice
Warm, confident, local, and plain-spoken. Write as "we" (the Elevate Destin team). Short sentences. No hype words
("ultimate", "hidden gem", "nestled", "paradise", "unforgettable"), no exclamation marks, no emoji.
Plain American English; spell out "Florida" in prose; Destin, FL is fine in titles.

## Hard rules
- **Never** publish, hint at, or describe the location of the Date Nights property (no address, street, neighborhood,
  landmarks, or "near X"). It is "a private residence in Destin".
- Never say Date Nights booking, gift cards, or Valentine's packages are available until the content files show them
  live or published. Link `/date-nights/valentines/` and `/date-nights/gift-cards/` only when those pages are published (the build rejects links to unpublished pages).
- Never invent or quote prices, rates, savings, discounts, or guarantees for Elevate Business services. Industry cost
  ranges from cited third-party sources are fine, clearly attributed.
- Never imply Elevate offers something it does not (no massage, lodging, alcohol service, boat tours, or legal or tax advice).
- Never name Elevate sponsors, partners, or guests unless they appear in the content files with approval.
- Name third-party businesses only with facts from their own site or an official source fetched in this run (in `sources`).
  No rankings like "the best" unless they are clearly our opinion ("our picks"). No negative claims about named businesses.
- No fabricated experiences, quotes, reviews, or statistics. No AI disclaimers in the article text.

## Commands
- Next topic: `npm run blog:next -- --json` (ranked list without `--json`)
- Compile posts only: `npm run blog`
- Validate everything (build plus tests): `npm run check`
- Preview: `npm run dev`, then open `/blog/<slug>/`
