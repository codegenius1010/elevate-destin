# Business and podcast forms: GoHighLevel setup

All four forms use the **Elevate Business** sub-account and one Private Integration token. Forms are switched on in Vercel only after their workflow works in Preview.

## Forms

| Page | `formType` | Tags added | Webhook |
| --- | --- | --- | --- |
| `/business/`, `/automation/`, `/marketing/` | `business-consultation` | `elevate-business`, `consultation-request` | `GHL_BUSINESS_WEBHOOK_URL` |
| `/business/websites/` | `website-request` | `elevate-business`, `website-request` | same |
| `/business/growth-audit/` | `growth-audit` | `elevate-business`, `growth-audit-request` | same |
| `/podcast/become-a-guest/` | `podcast-guest-application` | `podcast-guest`, `podcast-application` | `GHL_PODCAST_WEBHOOK_URL` |

Outside production, every contact also gets a `test` tag.

## Set up once

1. **Token** (Settings → Private Integrations) with `contacts.write` and `locations/customFields.readonly`.
2. **Contact settings:** allow duplicates off, matched by email and then phone.
3. **Twelve contact fields**, named exactly: `Business Services Wanted`, `Business Biggest Problem`, `Business Preferred Contact`, `Business Request Page`, `Business UTM Source`, `Business UTM Medium`, `Business UTM Campaign`, `Business UTM Term`, `Business UTM Content`, `Business Text Consent`, `Business Text Consent Date`, `Business Text Consent Wording`. The names must match `server/business/consultation.js`.

## Business workflow

Trigger: Inbound Webhook. Copy its URL into `GHL_BUSINESS_WEBHOOK_URL`, send one Preview test, and pick it as the sample.

1. Find the contact by `email`.
2. Stop if `test` is `Yes`, except while testing with your own address.
3. Create an opportunity in the business pipeline at **New lead**, named with `businessName` and `formType`.
4. Branch on `formType` for the reply: consultation, website request or growth audit.
5. Notify yourself.
6. Text **only** if `textConsent` is `Yes`. End follow-ups when the person replies or books.

Pipeline: New lead → Discovery booked → Discovery completed → Qualified → Proposal sent → Won / Lost → Onboarding → Active client.

## Podcast workflow

A separate Inbound Webhook and a separate pipeline. The form doesn't ask for texting or marketing consent, so send **only** messages about the application or interview. Never add these people to the business pipeline or a sales sequence.

Pipeline: Applied → Invited → Interested → Scheduled → Interview completed → Content in production → Published / Delivered → Follow-up permission confirmed.

Calendar: a 30-minute conversation in a 45-minute slot, with the guest's time zone, and reschedule and cancel links in every reminder.

## Booking links

With `VITE_BOOKING_URL_BUSINESS` or `VITE_BOOKING_URL_PODCAST` set, people see "Choose a time" after a successful form. Without them, the message says you'll follow up. The site never says a time is booked; only the calendar can. If you pick guests by hand, leave the podcast link empty and send it when you accept someone.

## Vercel variables

Add to **Preview** first, then Production once the tests pass. `VITE_` values take effect on the next build.

| Variable | Value |
| --- | --- |
| `GHL_PRIVATE_TOKEN` | Private Integration token (secret) |
| `GHL_LOCATION_ID` | Sub-account ID |
| `GHL_BUSINESS_WEBHOOK_URL` | Business workflow URL (secret) |
| `GHL_PODCAST_WEBHOOK_URL` | Podcast workflow URL (secret) |
| `VITE_FORM_ENDPOINT_CONSULTATION` | `/api/consultation` (turns on all three business forms) |
| `VITE_FORM_ENDPOINT_GUEST` | `/api/podcast-guest` |
| `VITE_BOOKING_URL_BUSINESS`, `VITE_BOOKING_URL_PODCAST` | Calendar links (optional) |
| `SHOW_DRAFT_PRICING` | `1` in Preview only, to review unapproved prices |

`GHL_WEBHOOK_URL` and `GHL_API_TOKEN` belong to Date Nights. If either form's settings are missing, visitors see an error and the Instagram option, never a false success.

## Test in Preview

Send each form once with your own email. Check the contact, tags, note, opportunity, `formType` and reply. Send the same email from the podcast form and check that no business tag or opportunity is added by it. Then delete the test records.

## Website prices

Prices are in `content-store/catalog.json`. The two website plans are approved ($99 and $149 a month, no standard setup fee). The other services in that file have `public: false`: their prices are **not** approved and never reach the website.

To change a price, raise `catalog_version`, update `authorization_ref` (who approved it and when) and `effective_at`, then rebuild. To take prices down, set `status` to `draft`; pages go back to "Request a quote". Customer terms are drafted in [WEBSITE_PLAN_TERMS.md](WEBSITE_PLAN_TERMS.md).
