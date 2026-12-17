# Elevate Date Nights: Experience Plan

Elevate Date Nights is a private, couples-only spa evening at a private residence in Destin. It is presented as a hospitality experience. It is **not** a dating app, matchmaking service, hotel, or adult-entertainment business, and the copy and metadata never suggest otherwise. Second Skin Boudoir is the independent photography partner. All boudoir imagery stays on Second Skin's own channels.

## Current state

| Area | State |
| --- | --- |
| Booking mode | **`coming-soon`**. Package pages are live, and every call to action leads to the **priority list** form. No reservations or payments are taken. |
| Public pages (in sitemap) | `/date-nights/`, `/date-nights/fire-and-ice/`, `/date-nights/signature-evening/`, `/date-nights/boudoir/` |
| Public, noindex | `/date-nights/book/` (the priority list form today; the booking flow later) |
| Built only when their campaign leaves `draft` | `/date-nights/gift-cards/`, `/date-nights/valentines/` |
| Built only when published (needs 6+ verified entries) | `/guides/date-night-ideas-in-destin/` |
| Homepage | The fourth division card and the "An Evening That's Entirely Yours." feature. Join the Community stays the primary CTA. |
| Navigation | Home · Social Events · Date Nights · Podcast · Discover Local · For Businesses · Join the Community |
| Launch gates | 13 of 13 **open** (`ops/launch-readiness.json`). The build refuses `live` until each one is confirmed with a name and date. |

## Packages (prices per couple)

| Package | Price | Length | Slot | Notes |
| --- | --- | --- | --- | --- |
| Fire & Ice | $299 | 90 min | 3:00 or 5:15 PM | Founding-couples rate of $229 for the first 10 couples, once approved |
| Signature Evening | $599 | 150 min | 7:30 PM (final slot only) | Recommended. The "$250 photo value" line stays hidden until approved (`photoValue.approved`). |
| Boudoir Night: Essentials / Collection / Luxe | $1,199 / $1,599 / $2,099 | **Unresolved** | 7:30 PM (final slot only), 1 per day | Needs about 210 min, but the slot allows about 180. Reservations stay disabled until the owner decides (see `DATE_NIGHT_BOOKING_RULES.md`). |

Add-ons are Boudoir Mini, Keepsake Photography, Extra Hour, Firepit Cinema, LED Candle Fireplace, Charcuterie, Additional Photos, and Full Gallery. Each is shown with its eligibility, and all are marked "coming soon." Amenities that aren't installed and approved yet (the cold plunge and the LED candle fireplace) show as coming soon and block a package from going live.

## Architecture

```
src/content/date-nights.js   Public catalog: settings, amenities, packages, add-ons, schedule template,
                             terms (draft), occasions, campaigns, FAQs, guides. Validated: no private keys.
src/pages/DateNights.jsx     Landing, package pages, book/priority, gift cards, Valentine's, guide.
server/date-nights/          Booking engine (not bundled): time zone math, rules, holds, payments,
                             cancellations, damage hold, gift cards, campaign counters, reporting, launch gates.
ops/                         Private: launch-readiness.json, financial-assumptions.json. Never deployed.
tests/booking.test.mjs       Engine tests (DST, conflicts, holds, webhooks, refunds, gift cards, gates).
```

The website stays static. Live booking needs a small backend (an API plus a database) that wraps `server/date-nights/` with:

- A real store that keeps the same atomic `transaction` guarantee (for example, a Postgres exclusion constraint on the property time range).
- A payment processor (Stripe is recommended for holds and webhooks; don't assume Beacon offers an API until that's confirmed in writing).
- Admin authentication, e-signature waivers, and a GoHighLevel webhook for the `date-nights` segment.

Candidates: Cloudflare Workers + D1, Netlify Functions + a managed Postgres, or Supabase. **This is an owner decision**, and nothing has been provisioned.

## Privacy rules (enforced)

- No property address, coordinates, gate or access codes, or neighborhood details in any public file, page, bundle, sitemap, schema, image, or API response. The schema rejects keys such as `address`, `arrival*`, `accessCode`, `lat`/`lng`, `custody*`, `cost*`, `margin*`, and `contribution*`. `tests/build.test.mjs` scans `dist/` for leaks.
- Arrival instructions are stored only server-side. They are released only to a **confirmed** reservation whose waivers are complete (`canReleaseArrivalInstructions`).
- Nothing about the owner, family, or household schedules appears anywhere in the codebase, the copy, or admin views.
- Contribution and margin estimates (internal: F&I about $257, Signature about $431, Boudoir about $1,013, $1,401, and $1,736) live only in `ops/financial-assumptions.json`.

## Campaigns (all `draft`, `salesEnabled: false`)

| Campaign | Rule |
| --- | --- |
| Founding Couples | Fire & Ice at $229 for the first 10 **paid** couples. Counted server-side (`campaignRemaining`). Any "spots left" display must come from that live count, never a made-up number. Reviews are invited but never required for the price. |
| Holiday gift cards 2026 | Promo through Dec 24 2026. **No paid sales** until gift-card terms are reviewed (state law on expiry and fees) and payments are tested. |
| Valentine's 2027 | Feb 12–15 2027, Signature Evening at $649. Release Jan 10 2027. |

## Decisions needed from the owner

1. **Boudoir Night length.** It needs about 210 minutes. From the 7:30 PM slot that ends at 11:00 PM, which is the latest allowed end, but its outdoor amenities would run past the 10:00 PM quiet time. Options:
   - (a) Start Boudoir at 6:30 PM and close the 5:15 Fire & Ice slot on Boudoir days. This is recommended: the experience stays whole and outdoor use finishes in time.
   - (b) Trim Boudoir to fit 180 minutes.
   - (c) Schedule the outdoor portion first and end indoors by 11:00 PM. This needs the engine's outdoor rule changed to cover only the outdoor segment.
2. **Keepsake Photography (+15 min) and Extra Hour (+60 min) on daytime Fire & Ice.** With the 45-minute reset, neither fits before the next slot. Options: allow them only when the following slot is unbooked (`allowExtensionIntoOpenSlot`), or limit them to the 5:15 slot on days with no evening booking.
3. Thursday availability (it is configured, but off).
4. Whether to publish the "$250 photography value" line.
5. Backend platform, payment processor, and waiver provider.
