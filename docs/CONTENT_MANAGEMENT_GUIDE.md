# Content Management Guide

All site content lives in plain JavaScript files in `src/content/`. You don't need a CMS. To publish, edit a file, run `npm run check`, and deploy `dist/`.

The build validates content (`src/content/schema.js`). When something is wrong, it stops with a message that names the file and field, for example `events[white-social-2026].gallery[3]: media "ws-99" not found`. Warnings are printed but don't stop the build.

## Statuses

| Status | Meaning |
| --- | --- |
| `draft` | Not built in production. Viewable in `npm run dev` by adding `?preview` to the URL. Never in the sitemap or navigation. |
| `published` | Live, and listed in the sitemap. |
| `coming-soon` | (Services, podcast, Date Nights) The page is live but explains that the offering isn't available yet. No prices or booking. |

## Events (`src/content/events.js`)

Each event has a `slug`, which becomes `/events/<slug>/`, along with `status`, `date` (`YYYY-MM-DD`), `title`, `summary`, and `location`.

- **Upcoming or past is automatic.** Events dated today or later (Central time) count as upcoming. After the date passes, the next build moves the event into the recap layout. Rebuild after each event.
- **Private locations.** For house parties and private homes, use:
  ```js
  location: { visibility: 'private', publicLabel: 'Private residence in Destin', note: 'Address shared with confirmed guests.' }
  ```
  Validation rejects any other key, such as an address or coordinates, on a private location. Private events also get no `Event` structured data, so a location never leaks to search engines.
- **Unconfirmed details.** Set `highlights.confirmed: false` until the details are final. The page then shows only "details to be announced."
- **Recap fields:** `cover`, `gallery` (media ids), `videos`, `credits` (DJs, photographer), `sponsors`, and `impact` (an initiative id).
- **Sponsors** only appear with `approved: true`. Set it only once you have written approval, and keep that approval on file. Never list a business that hasn't agreed.

## Community impact (`initiatives.js`)

Record only what is documented. `outcomes` (such as toys collected or dollars raised) stays empty until a count is confirmed. Add delivery photos only after you have permission from the recipient organization.

## Podcast (`podcast.js`, `site.js → podcastSettings`)

- Change the show name, hosts, and platform links in `podcastSettings`. The site updates everywhere.
- Each host has a `headline`, a `bio` (a list of paragraphs) and an `image`. `name` is optional; add it and it appears above the headline.
- Add episodes to `episodes` using the schema documented in that file. An episode needs a title, a date, at least a short summary, and either a YouTube id or an audio URL. Link a business with `business.profile` (its spotlight slug).

## Local spotlight (`businesses.js`)

Add a business only after the interview or feature has actually happened and the owner has approved the text. Each profile needs a real story (at least 400 characters), the category, and the website or Instagram the owner wants linked. `city`, `offerings`, `photos`, `episodes` and `lastVerified` are optional and appear when filled in. `/local-spotlight/` stays `noindex` until the first business is published, and gains search and filters as it grows. Profiles and episodes can also arrive from Elevate OS: see [the contract](integrations/elevate-os-contract.md). Never edit `imported.js` by hand.

## Business services (`services.js`)

Each service has a summary, `gets` ("What you get") and `benefits` ("Why it helps"). `serviceGroups` in the same file sets the seven categories on `/business/`, the page each one's details live on, and the "Sound familiar?" links. Page copy for `/business/automation/`, `/business/marketing/`, `/business/websites/` and `/business/growth-audit/` is in `business-pages.js`. The bio near the form is `businessLead` in `site.js`. To pause a service, set its `status` to `hidden`: the page, consultation form and structured data all follow.

Services list outcomes, not prices. Validation rejects dollar amounts, percentages and guarantees in service copy, because no service pricing has been approved. Website plan prices are separate: see [Approving website prices](BUSINESS_AND_PODCAST_SETUP.md#approving-website-prices). Don't add claims about merchant services savings or rates, or name a processor, until they are verified in writing. Keep the commission note on that card.

### Business forms

Setup, tags and workflows are in [BUSINESS_AND_PODCAST_SETUP.md](BUSINESS_AND_PODCAST_SETUP.md). The consultation, website request and growth audit forms share one endpoint.

Each form posts to `api/consultation.js`, which saves the contact in GoHighLevel and then calls the "Business: new request" workflow's Inbound Webhook (`GHL_BUSINESS_WEBHOOK_URL`). That workflow sends the reply and adds the request to the pipeline. If you change the keys in `webhookPayload`, choose a new sample request in the workflow trigger. The choices and the texting consent wording live in `src/content/consultation.js`. The GoHighLevel custom field names are in `server/business/consultation.js` and must match the fields in GoHighLevel exactly. The forms replace the Instagram instructions only when `VITE_FORM_ENDPOINT_CONSULTATION` is set at build time.

## Forms (`forms.js`)

Each form defines its fields, required flags, and analytics events. Every submission includes:

- `form`
- `segment`: `podcast-guests`, `business-prospects`, `partners`, or `date-nights`
- `page`
- UTM data
- `submittedAt`

Use `segment` to route submissions in your CRM, such as GoHighLevel. Keep the Date Nights segment out of general marketing automations.

## Date Nights (`date-nights.js`)

See [DATE_NIGHT_EXPERIENCE_PLAN.md](DATE_NIGHT_EXPERIENCE_PLAN.md). The short version:

- `dateNights.bookingMode` controls the division: `draft`, `coming-soon`, `waitlist`, or `live`. It is `coming-soon` today.
- A package can only be `live` when the booking mode is `live`, its duration is set, every amenity it includes is approved, and every launch gate in `ops/launch-readiness.json` is confirmed. The build enforces each of these.
- This file is public. Validation rejects any key that looks private, such as `address`, `arrival…`, `accessCode`, `lat`/`lng`, `custody…`, `cost…`, `margin…`, or `contribution…`. Private data belongs in `ops/` or in the booking system.

## Previewing

```sh
npm run dev                                 # drafts visible with ?preview
BUILD_DATE=2027-01-02 npm run build         # see the site as of a date
npm run check                               # what CI should run
```
