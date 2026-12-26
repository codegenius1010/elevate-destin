# Elevate OS ↔ website contract (schema version 1)

Status: **proposal, tested with made-up fixtures only.** Nothing here is connected to a live Elevate OS, and both projects need to agree on it before that changes. The website works fully without Elevate OS.

- Rules in code: `server/integration/contract.js` (fields), `store.js` (order and duplicates), `signature.js`, `endpoint.js`
- Fixtures both projects can test against: `tests/fixtures/os/`. Tests: `tests/integration.test.mjs`

## Who owns what

| Thing | Owner | The website |
| --- | --- | --- |
| Public pages, and what is actually live | Website | Renders, publishes, reports publication state |
| Contacts, appointments, consent, messages | GoHighLevel | Sends each form once. Never messages anyone itself |
| Lead research, scores, outreach, private previews, invoices | Elevate OS | Never receives them |
| Service catalog and prices | Elevate OS or the owner | Shows the latest approved version, or "Request a quote" |
| Recording, editing, clips, rights | Elevate OS | Receives approved public assets only |

## Events

Every event has `schema_version` (`"1"`), `event_id`, `event_type`, `occurred_at` (UTC, ending in `Z`) and one body. IDs are 6 to 80 lowercase letters, numbers, `_` or `-`.

| Event | From → to | Body | Status |
| --- | --- | --- | --- |
| `content.draft.upsert.v1` | OS → website | `content` | Built and tested |
| `content.publication.authorized.v1` | OS → website | `publication` | Built and tested |
| `catalog.approved.v1` | OS → website | `catalog` | Built and tested |
| `content.publication.state.v1` | Website → OS | Read from `/integration/publication-state.json` | Built. OS polls it; nothing is pushed |
| `website.lead.received.v1` | GoHighLevel → OS | `lead` | Fixture only. OS builds it from the GoHighLevel webhook below |
| `podcast.booking.confirmed.v1` | GoHighLevel → OS | `booking` | Fixture only |
| `customer.order.confirmed.v1` | Billing provider → OS | `order` | Fixture only. No billing provider chosen |

### Content rules

1. A draft never publishes anything. Publishing needs a separate authorization naming the **exact latest revision**, whose rights are `approved` with a `rights_ref`.
2. A new draft does not change the live page until it is authorized too.
3. Unpublishing always works. Every revision seen up to then is blocked; send a higher revision to publish again.
4. Only listed fields are accepted. One unknown field (a score, a note, consent data) rejects the whole event.
5. Text is plain text; HTML is rejected. Links must be public `https`. Asset hosts must be on the approved list. The website never downloads a URL it was sent.
6. `sponsored` is required on profiles and episodes, so paid placement is always labeled.
7. A published slug cannot change, which protects existing links.
8. Unpublishing removes a page from the site, not from Git history. If something must be erased completely, that is a manual job for the owner.

Types: `business_profile`, `podcast_episode`, `article`. Field lists are in `PUBLIC_FIELDS` in `contract.js`. An article must also pass the blog's own checks.

### Duplicates and ordering

| Case | Result |
| --- | --- |
| Same `event_id`, same body | `duplicate`; safe to retry |
| Same `event_id`, different body | Rejected, `event-id-reused` |
| Older revision | Rejected, `stale-revision` |
| Publish before its draft arrives | Rejected, `unknown-content` or `revision-mismatch`; retry after the draft |
| Publish an unpublished revision | Rejected, `revision-removed` |
| Older catalog, or the same approved version again | Rejected, `stale-catalog` |

## How content gets in today

Vercel functions can't keep files, and the site has no database. So content arrives as event files, committed to Git, where each change can be reviewed, previewed and rolled back:

```sh
npm run os -- check  profile.json    # validate only
npm run os -- import profile.json    # apply to content-store/ and update the site's copy
npm run os -- list
```

Nothing is live until the change is reviewed, merged and deployed. Fixtures are refused by the importer and by the build. Approved asset hosts for this route are in `content-store/settings.json` (empty now, so any asset is rejected).

## The HTTP endpoint

`POST /api/integration/events`. It is **off by default**.

| `INTEGRATION_MODE` | Behavior |
| --- | --- |
| Not set | `503 integration-disabled` |
| `mock` | Full checks, and answers `{"mode":"mock","persisted":false}`. Saves nothing. Never runs in production |

There is no live mode, because that needs a durable store. An event must never be acknowledged as saved when it wasn't.

**Signing.** `x-elevate-timestamp` is Unix seconds. `x-elevate-signature` is `v1=` plus the hex HMAC-SHA256 of `timestamp + "." + raw body`. Requests more than 5 minutes out are refused. To rotate, set two secrets separated by a comma, switch the sender, then remove the old one. Secrets need at least 32 characters.

**Answers.** `200` accepted or duplicate · `400` not JSON · `401` bad signature · `409` ordering or rights problem · `413` over 300 KB · `422` invalid fields · `503` off. Retry `503`, timeouts and `409 unknown-content` with increasing delays, using the same `event_id`. Don't retry other `4xx`; show them to a person. After a timeout, check the publication state instead of assuming failure.

**Settings** (server only): `INTEGRATION_MODE`, `ELEVATE_OS_INBOUND_SIGNING_SECRET`, `CONTENT_ASSET_HOST_ALLOWLIST`. Use different secrets for staging and production.

## Leads: GoHighLevel → Elevate OS

The website sends each form to GoHighLevel **once** and does not also send it to Elevate OS. OS should consume GoHighLevel's events. The workflow webhook carries:

| Website field | `website.lead.received.v1` |
| --- | --- |
| `eventId` | `lead.submission_id`; the same on a retry, so skip repeats |
| `contactId` | `lead.contact_ref` |
| `formType` `business-consultation` / `website-request` / `growth-audit` | `lead.intent` `consultation` / `website` / `audit` |
| `plan` | `lead.plan_id` |
| `ref` | `lead.referral_ref` |
| `utm_*` | `lead.campaign` |
| `textConsent` `Yes` / `No` | `lead.text_consent`. The full record stays in GoHighLevel |

- `formType: podcast-guest-application` arrives on a separate webhook. It is **editorial**: never open a sales opportunity from it or treat it as marketing consent.
- `test: Yes` means the form was not sent from production. Ignore it in real pipelines.
- `ref` comes from `?ref=` in a public link, so anyone can type one. It suggests attribution. It never proves identity, grants access or records consent.

## Status mapping

| Fact | Confirmed by | Not proof |
| --- | --- | --- |
| Form received | GoHighLevel accepted every step | A click on the submit button |
| Appointment booked | GoHighLevel calendar event | `booking_link_click` in analytics |
| Order paid | The billing provider's verified event | A website request |
| Page live | `/integration/publication-state.json` on the live site | An accepted authorization |

## Mock scenarios covered by tests

Valid draft, publish and unpublish · duplicate, reused, stale and out-of-order events · missing rights · 18 private, unsafe or malformed payloads · wrong, old, altered and missing signatures, and secret rotation · endpoint off, production-blocked, oversized · catalog not yet effective, hidden plans · fixture profile and episode rendered through the real pages. The website never calls Elevate OS, so OS being unavailable can't affect visitors.

## Handoff note for the Elevate OS session

1. Validate your exports against `tests/fixtures/os/` and `contract.js`. Start with `profile-draft.json` and `profile-publish.json`.
2. Send drafts and authorizations as separate events. Strip every private field first.
3. Consume leads from GoHighLevel, keyed by `eventId`. Don't create a second contact record from the website.
4. Preview sites stay on your side with expiring access. The public site doesn't link to or list them.
5. Read the publication state to confirm what is live.

**To decide together:** the durable store for a live endpoint · the approved asset host · whether OS or the owner issues catalog approvals · how referral codes are created · the billing provider · where the customer intake form lives · how long to keep `events.json` hashes.
