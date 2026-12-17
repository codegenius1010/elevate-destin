# SEO and Analytics

## What every page gets (automatic)

Built in `src/lib/seo.js` and `src/routes.jsx`:

- A unique `<title>` and meta description. The tests fail on duplicates.
- A canonical URL, `og:*` and Twitter card tags, and a 1200×630 share image (the White Social group photo by default).
- `robots: noindex` on utility pages (the booking/priority page, the empty spotlight directory, redirects, and 404).
- JSON-LD structured data:
  - **Organization** and **WebSite** on the home page.
  - **BreadcrumbList** on inner pages.
  - **Event** for public-venue events only. Private-residence events get none, so no location leaks.
  - **VideoObject** for recap videos.
  - **PodcastEpisode** for published episodes.
  - **LocalBusiness** for spotlight profiles.
  - **BlogPosting** for blog articles, plus **FAQPage** when an article has an FAQ section.
  - **Service** for Date Nights packages. Offers and prices are included only when a package is live.
- Prerendered HTML: search engines and social previews see full content without running JavaScript.
- `sitemap.xml` with published, indexable pages only, and `robots.txt` pointing to it. Drafts, unpublished Date Nights pages, and noindex pages are excluded.

## Redirects

| From | To | How |
| --- | --- | --- |
| `/white-social/` (old event page) | `/events/white-social-2026/` | `public/_redirects` (301 on Netlify or Cloudflare Pages) plus a prerendered meta-refresh page with a canonical tag that works on any host |

On other hosts, add the equivalent 301 rule. For Vercel, use `vercel.json` `redirects`. For S3/CloudFront, use a redirect object or a function.

## Local SEO notes

- Keyword research (search volume, difficulty, intent, seasonality) was run on 2026-12-17 with DataForSEO and lives in [seo/keyword-plan.json](../seo/keyword-plan.json). The blog works through that plan (see [BLOG_GUIDE.md](BLOG_GUIDE.md)). Transactional "service + city" keywords such as "web design destin" are listed under `landingPages` for future service pages.
- **Never** put the Date Nights property address in any schema, page, sitemap, or Google Business Profile. If you create a Business Profile, use a service-area business with the address hidden.
- Guides (for example `/guides/date-night-ideas-in-destin/`) publish only with verified third-party details. See `CONTENT_MANAGEMENT_GUIDE.md`.

## Analytics setup (GA4)

1. Create a GA4 property and a web data stream for `elevatedestin.com`.
2. Set `VITE_GA_MEASUREMENT_ID=G-XXXXXXX` and rebuild.
3. In GA4, mark these as **key events**:
   - `join_click`
   - `podcast_guest_application_submit`
   - `business_consultation_submit`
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
| `*_start` / `*_submit` for the guest, consultation, and sponsor forms | First interaction with a form / **successful** delivery (only after the endpoint returns 2xx) |
| `date_night_view`, `date_night_package_view` | Date Nights page views |
| `date_night_priority_click` | A "Join the Priority List" button is clicked (`package` shows which) |
| `date_night_priority_start`, `date_night_priority_signup` | Priority form started / successfully delivered |
| `second_skin_referral` | Outbound click to Second Skin Boudoir (once its URL is set) |
| `date_night_booking_start`, `…_booking_complete`, `…_add_on_purchase`, `…_gift_card_purchase`, `…_valentines_conversion`, `…_founding_conversion` | **Reserved for live booking.** Completion and purchase events must be sent server-side, from the verified payment webhook, never from the browser. |

## UTM conventions

UTMs on the landing URL are saved for the session and attached to every event and form submission (`utm` in the payload).

- `utm_source`: `instagram`, `facebook`, `tiktok`, `google`, `newsletter`, `partner-<slug>`, or `qr`
- `utm_medium`: `social`, `bio`, `story`, `dm`, `email`, `print`, `referral`, or `paid`
- `utm_campaign`: kebab-case with the year, for example `nye-2026`, `white-social-recap-2026`, `date-nights-launch`, `valentines-2027`, `podcast-launch`
- `utm_content`: the specific creative, for example `reel-1` or `story-countdown`

Example Instagram bio link: `https://elevatedestin.com/?utm_source=instagram&utm_medium=bio&utm_campaign=community`

## After launch

- Verify the domain in Google Search Console, submit `sitemap.xml`, and watch the Coverage and Enhancements reports.
- Test a few URLs in the Rich Results Test (home, the White Social recap, and a Date Nights package).
- Check Core Web Vitals in PageSpeed Insights. Pages are static, and images are responsive WebP, so LCP should be the hero image.
