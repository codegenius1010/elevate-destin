# Blog Guide

The blog lives at `/blog/`. Each article targets one researched keyword from [seo/keyword-plan.json](../seo/keyword-plan.json)
and sends readers to one of the four divisions. New articles are written by the `seo-blog` skill
(`.claude/skills/seo-blog/`), configured for this site in [seo/blog-config.md](../seo/blog-config.md). Every article
arrives as a pull request for review.

## How it works

1. `npm run blog:next` ranks the keyword plan for today's date (volume, difficulty, fit with our offerings, seasonality).
2. The skill studies the live Google results for the keyword, verifies every fact at its source, and writes
   `src/content/blog/posts/<slug>.md`.
3. `npm run check` compiles posts (`scripts/build-blog.mjs`), validates them, prerenders every page, and runs the tests.
4. The article goes up as a pull request. Merging and deploying publishes it.

## Post format

One markdown file per post in `src/content/blog/posts/`. The file name is the URL: `things-to-do-in-destin-for-couples.md`
becomes `/blog/things-to-do-in-destin-for-couples/`. **Never rename a published post**: that breaks its URL and loses its ranking.

```markdown
---
title: "Things to Do in Destin for Couples: 15 Ideas Locals Love"
seoTitle: "Things to Do in Destin for Couples (Local Guide)"   # optional; used for <title> when the title is long
description: "120-158 characters with the primary keyword and a reason to click."
date: 2027-01-08            # publish date. A future date schedules the post: it appears on the first build on or after that day.
updated: 2027-01-08         # change when you materially update the post
status: published           # draft | published
cluster: date-nights        # date-nights | social | business | community
cta: date-nights            # optional; which closing call to action to show (defaults to cluster)
primaryKeyword: things to do in destin for couples
secondaryKeywords:
  - romantic things to do in destin
  - activities in destin fl for couples
image: ws-22                # optional approved photo id from src/content/media/
imageAlt: "Couple at The White Social in Destin"   # optional; defaults to the photo's alt text
sources:
  - https://www.floridastateparks.org/parks-and-trails/henderson-beach-state-park
factCheckedAt: 2027-01-08
related:                                # optional; up to 3 published post slugs shown as related posts
  - romantic-restaurants-in-destin
---

Open with the answer in the first paragraph, and use the primary keyword there.

## A section heading

Body text. Link to [our Date Nights](/date-nights/) and other pages on the site.

## Frequently asked questions

### Is Destin good for couples?

Answer in two to four sentences.
```

- No `#` (H1) headings in the body: the title is the page's H1.
- `## Frequently asked questions` with `###` questions becomes FAQ structured data automatically.
- A table of contents is built from the `##` headings.
- External links open in a new tab automatically.
- `image` is optional. Use only an approved photo that actually shows the topic (never another event's photos as stand-ins); no image is better than a misleading one.
- Straight (') and curly (’) apostrophes are equivalent for the keyword check: "New Year's Eve" matches the keyword "new years eve".

## What the build checks (a published post fails if any of these is wrong)

| Rule | Why |
| --- | --- |
| At least 900 words, 3 `##` sections, and no H1 in the body | Thin pages don't rank and hurt the whole site |
| Title (or `seoTitle`) contains the primary keyword and is 70 characters or fewer | The clearest ranking and click signal |
| Description is 70-170 characters | Shown in search results |
| No other post targets the same primary keyword | Two posts on one keyword compete with each other |
| At least 3 links to pages on this site, and every one is a published page | Internal links pass authority to the money pages |
| `sources` (https URLs) and `factCheckedAt` | Every fact is traceable |
| `image` is an approved, processed photo | Same media policy as the rest of the site |

Warnings (not blocking): title over 60 characters, keyword missing from the description or first paragraph, or no body link to the cluster's money page.

## What every post gets automatically

- A `<title>`, meta description, canonical URL, and Open Graph and Twitter tags.
- `BlogPosting` and `BreadcrumbList` JSON-LD, plus `FAQPage` when it has an FAQ section.
- A sitemap entry with `lastmod` taken from `updated`.
- A table of contents, a call-to-action box for its cluster, a sources list, and three related posts (the `related` list first, then posts from the same cluster). When you publish a post, add it to the `related` list of one or two older posts so it gets links from them.
- Prerendered HTML. Article text is not included in the JavaScript bundle, so the site stays fast as the blog grows.

## Editing by hand

Edit the markdown file and run `npm run check`. To unpublish a post, set `status: draft`. Its URL then returns 404, so
prefer updating the post over removing it. To write a specific topic next, set that item's `status` to `"next"` in
the keyword plan.

## Measuring results

- Google Search Console: performance by page (`/blog/`), queries per post, and index coverage.
- GA4: the `blog_cta_*` events (`blog_cta_date_nights`, `blog_cta_events`, `blog_cta_business`, `blog_cta_podcast`) count
  call-to-action clicks from articles. Mark them as key events if you want them in conversion reports.
- Revisit posts after 3 months. Posts ranking 8-20 for their keyword are the best candidates for a refresh.
