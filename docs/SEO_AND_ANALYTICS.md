# SEO and Analytics

## What every page gets (automatic)

Built in `src/lib/seo.js` and `src/routes.jsx`:

- A unique `<title>` and meta description. The tests fail on duplicates.
- A canonical URL, `og:*` and Twitter card tags, and a 1200×630 share image (the White Social group photo by default; Date Nights pages use their own branded image). Every absolute URL uses **https://www.elevatedestin.com**, the primary domain on Vercel. `src/content/site.js` forces www even if `VITE_SITE_URL` is set to the bare domain, and a build test fails on any bare-domain URL.
- `robots: noindex` on utility pages (the booking/priority page, the empty spotlight directory, redirects, and 404).
- JSON-LD structured data:
  - **Organization** on every page, and **WebSite** on the home page.
  - **BreadcrumbList** on inner pages.
  - **Event** for public-venue events only. Private-residence events get none, so no location leaks.
  - **VideoObject** for recap videos.
  - **PodcastEpisode** for published episodes.
  - **LocalBusiness** for spotlight profiles.
  - **BlogPosting** for blog articles, plus **FAQPage** when an article has an FAQ section.
  - **Service** for Date Nights packages, with an **Offer** per price (per couple, USD). `availability` is added only once a package is actually bookable, so nothing is marked in stock while reservations are closed. No review or rating markup anywhere.
- Prerendered HTML: search engines and social previews see full content without running JavaScript.
- `sitemap.xml` with published, indexable pages only, and `robots.txt` pointing to it. Drafts, unpublished Date Nights pages, and noindex pages are excluded.

## Redirects

| From | To | How |
| --- | --- | --- |
| `elevatedestin.com/*` (bare domain) | `https://www.elevatedestin.com/*` | Vercel domain settings, plus a host rule in `vercel.json` |
| `/white-social/` (old event page) | `/events/white-social-2026/` | `vercel.json` (permanent), `public/_redirects` for Netlify/Cloudflare, plus a prerendered meta-refresh page |

Paths without a trailing slash (e.g. `/date-nights`) are served by Vercel with the same page, whose canonical tag points to the slash version.

## Local SEO notes

- Keyword research (search volume, difficulty, intent, seasonality) was run on 2026-12-17 with DataForSEO and lives in [seo/keyword-plan.json](../seo/keyword-plan.json). The blog works through that plan (see [BLOG_GUIDE.md](BLOG_GUIDE.md)). Transactional "service + city" keywords such as "web design destin" are listed under `landingPages` for future service pages.
- **Never** put the Date Nights property address in any schema, page, sitemap, or Google Business Profile. If you create a Business Profile, use a service-area business with the address hidden.
- The Destin date-night guide is the blog post `/blog/date-night-ideas-destin/` (the old draft `/guides/` page was retired before it was ever published).

## Analytics setup (GA4)

1. Create a GA4 property and a web data stream for `elevatedestin.com`.
2. Set `VITE_GA_MEASUREMENT_ID=G-XXXXXXX` and rebuild.
3. In GA4, mark these as **key events**:
   - `join_click`
   - `podcast_guest_application_submit`
   - `business_consultation_submit`
   - `website_request_submit`
   - `growth_audit_submit`
   - `sponsor_inquiry_submit`
   - `date_night_priority_signup`
   - (after booking launch) `date_night_booking_complete`
4. Register custom dimensions for `location`, `form`, `package`, and `utm_campaign`.

Analytics is skipped entirely for visitors whose browser sends Global Privacy Control or Do Not Track. Before launch, add a cookie notice if your audience or the law requires one. The privacy page already describes analytics.

## Conversion events

Defined in `src/lib/analytics.js`. Most fire through `data-track` attributes on links.

| Event | Fires when |
| --- | --- |
| `join_click` | Any "Join the Community" button is clicked (same name as the original site, so reports line up). `location` shows which button. |
| `instagram_profile_click`, `instagram_dm_click` | Instagram links are clicked |
| `event_rsvp_click` | The RSVP/DM call to action on an upcoming event is clicked |
| `gallery_open`, `gallery_navigate`, `video_play` | Recap engagement |
| `podcast_episode_play` | An episode video starts |
| `*_start` / `*_submit` for the guest, consultation, website request, growth audit, and sponsor forms | First interaction with a form / **successful** delivery (only after the endpoint returns 2xx) |
| `business_cta_click` | A business call to action is clicked |
| `booking_link_click` | The calendar was opened. **Not** a booking: only the calendar can confirm one |
| `share_click`, `profile_link_click` | A page is shared, or a link on a business profile is followed |
| `date_night_view`, `date_night_package_view` | Date Nights page views |
| `date_night_priority_click` | A "Join the Priority List" button is clicked (`package` shows which) |
| `date_night_priority_start`, `date_night_priority_signup` | Priority form started / successfully delivered. Parameters: `form`, `package`, `occasion` and UTMs only; never names, emails, or phone numbers. |
| `date_night_booking_start`, `…_booking_complete`, `…_add_on_purchase`, `…_gift_card_purchase`, `…_valentines_conversion`, `…_founding_conversion` | **Reserved for live booking.** Completion and purchase events must be sent server-side, from the verified payment webhook, never from the browser. |

## Referral codes

`?ref=code` (6 to 64 letters, numbers, `_` or `-`) is kept for the session and sent with forms only. It is removed from the address before analytics loads, so it never reaches GA4. Use a random code, never a name or email.

## UTM conventions

UTMs on the landing URL are saved for the session and attached to every event and form submission (`utm` in the payload).

- `utm_source`: `instagram`, `facebook`, `tiktok`, `google`, `newsletter`, `partner-<slug>`, or `qr`
- `utm_medium`: `social`, `bio`, `story`, `dm`, `email`, `print`, `referral`, or `paid`
- `utm_campaign`: kebab-case with the year, for example `nye-2026`, `white-social-recap-2026`, `date-nights-launch`, `valentines-2027`, `podcast-launch`
- `utm_content`: the specific creative, for example `reel-1` or `story-countdown`

Example Instagram bio link: `https://www.elevatedestin.com/?utm_source=instagram&utm_medium=bio&utm_campaign=community`

## After launch

- Verify the domain in Google Search Console, submit `sitemap.xml`, and watch the Coverage and Enhancements reports.
- Test a few URLs in the Rich Results Test (home, the White Social recap, and a Date Nights package).
- Check Core Web Vitals in PageSpeed Insights. Pages are static, and images are responsive WebP, so LCP should be the hero image.
