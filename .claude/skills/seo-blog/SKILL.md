---
name: seo-blog
description: Research-backed SEO blog production - pick the next keyword from the project's keyword plan, study the live search results, verify every fact, write the article, validate it with the project's build, and refill or refresh the keyword plan. Use when writing, scheduling, refreshing or planning blog articles for a website.
---
# SEO blog

Produces one publishable, search-targeted article per run from a researched keyword plan. Built for
unattended runs (a scheduled agent opens a pull request) and for a person asking "write the next post"
or "write a post about X".

## Project files (read these first)
- `seo/blog-config.md`: the business, its offerings and pages, voice, call-to-action map, hard rules
  (claims that are never allowed), and the project's commands. **It overrides this skill where they differ.**
- `seo/keyword-plan.json`: researched keywords with volume, difficulty (kd), intent, cluster, angle, status.
- The project's blog guide (named in the config): post format and where posts live.

If `seo/blog-config.md` or the plan is missing, stop and create them first (see "Set up a new site").

## Write the next article
1. **Pick.** Run the config's "next" command (for example `npm run blog:next -- --json`). Take `pick`
   unless the user named a topic; then find or add that topic in the plan. Never write a second post
   for a primary keyword that an existing post already targets: refresh that post instead.
2. **Study the results page.** For the primary keyword, get the live top 10 (DataForSEO
   `serp_organic_live_advanced` at the plan's `research.serpLocation`, `people_also_ask_click_depth: 1`; otherwise
   WebSearch). Note for each top result what it covers and how deep it goes, plus the People Also Ask
   questions and related searches. Decide the gap: what a searcher still needs that the top results miss
   (local specifics, current details, honest trade-offs, a clear plan). Match the dominant format (list,
   guide, how-to, cost breakdown).
3. **Gather and verify facts.** Every named business, venue, event, date, price, hour, statistic or
   rule must come from a source you fetched in this run, preferably the business's own site or an
   official source (city, state, card network, government agency). Record each URL in `sources`. If
   you cannot verify something, leave it out. Prefer recurring and evergreen facts; say "check current
   hours" rather than printing hours that change.
4. **Outline.** 4-8 `##` sections that follow the search intent, an FAQ section answering 3-5 real
   People Also Ask questions (`## Frequently asked questions`, each question a `###`), and an
   internal-link plan: at least 3 links to pages that exist, including the cluster's money page from the
   config, plus related published posts. Never link to drafts or guess URLs.
5. **Write** (format and front matter: see the project's blog guide).
   - Length follows the results page: usually 1,200-2,000 words; never pad to hit a number.
   - Title: contains the primary keyword, ideally first, under 60 characters (use `seoTitle` if the
     on-page title is longer). Description: 120-158 characters, keyword included, a reason to click.
   - Put the primary keyword in the first paragraph and in one `##` heading, and secondary keywords
     where they read naturally. Do not stuff keywords; repetition is not a target.
   - Open with the answer, not a preamble. Short paragraphs, specific details, scannable lists and a
     table where comparison helps.
   - Write as the business (the config gives the voice). Do not invent first-hand experiences ("we
     visited", "our favorite dish"), testimonials, reviews, quotes, statistics or prices.
   - Mention the business's own offering where it genuinely fits, once or twice, plus the closing call
     to action the page adds automatically. It is a guide first and an ad second.
6. **Validate.** Run the config's check command (for example `npm run check`). Fix every error. Validator
   warnings appear in the build output as `warning  blog/<slug>: ...`; fix the ones about the title, description or first paragraph. Re-run until it passes.
7. **Update the plan.** Set the item's `status` to `published` (or `draft` if a person must finish it),
   and add `"slug"` and `"publishedAt"`.
8. **Hand off.** In unattended runs: commit on a new branch `blog/<slug>`, push, and open a pull request
   (title `Blog: <title>`). In the description give the keyword, volume, kd, angle, word count, the
   sources, and a "please verify" list of any claims a person should double-check. Never merge it and
   never push to the main branch. In conversations: summarize the same and ask before committing.

## Refresh an existing article
Run when an article is older than 9 months, when a seasonal post's season is 6-10 weeks away, or when a
person asks. Re-check the results page and every fact, update the content, set `updated` and
`factCheckedAt` to today, keep the slug (the URL must not change), and validate as above.

## Refill the plan
Run when the next command reports fewer than 8 queued items, or monthly.
1. Seeds: the offerings and places in the config, plus queries existing posts already rank for (Search
   Console via the Windsor.ai `searchconsole` connector if it is connected).
2. Expand with DataForSEO Labs `keyword_suggestions` / `keyword_ideas` / `related_keywords`
   (filter `keyword_info.search_volume > 0`), then `bulk_keyword_difficulty` for the shortlist.
   Without DataForSEO, use Google Ads Keyword Planner exports or WebSearch autocomplete, and mark
   volume as `null` rather than guessing.
3. Group near-identical variants into one item (one primary keyword, the rest as secondaries). Drop
   anything that cannot honestly connect to an offering. Transactional "service + city" keywords go to
   `landingPages`, not blog items.
4. Add items with `volume`, `kd`, `cpc`, `intent`, `peakMonth` (from monthly searches), `cluster`,
   `cta`, `relevance` (3 sells an offering, 2 adjacent, 1 traffic only), `angle`, `status: "queued"`.
   Update `research.date`. Never delete published items.

## Set up a new site
1. Make sure the site can publish posts (a blog route, post format, sitemap entries, and Article JSON-LD),
   with validation that blocks thin or unsourced posts. Copy the pattern from an existing factory
   project if one has it.
2. Write `seo/blog-config.md` with the sections: Business, Offerings and money pages, Audience and
   area, Voice, Clusters and calls to action, Hard rules, Commands.
3. Build the first plan with "Refill the plan" (aim for 20-30 items) and record the method in `research`.

## Quality bar (reject your own draft if any is true)
- A claim has no source fetched in this run, or a source does not say what the article says.
- It reads like a rewrite of the top result instead of adding something.
- It promises something the business does not offer, or uses a price, guarantee or claim the config forbids.
- The keyword plan or validation was skipped.
