# Growth platform: progress

Updated 2026-12-26. Branch `website-growth-platform`, which includes `business-page-services`. **Not merged, and not in production.**

## Built

| Priority | Item | Where |
| --- | --- | --- |
| P0 | Consultation, website request, growth audit and guest forms, delivered to GoHighLevel | `api/`, `server/`, `src/content/forms.js` |
| P0 | Website plans page, with approved prices ($99 and $149 a month, no standard setup fee) | `/business/websites/`, `content-store/catalog.json` |
| P0 | Free growth audit page | `/business/growth-audit/` |
| P0 | Remote guest application, kept apart from sales | `/podcast/become-a-guest/` |
| P1 | "Elevate Destin for Business" landing page, own look and menu | `/business/` |
| P1 | Automation and marketing pages | `/business/automation/`, `/business/marketing/` |
| P1 | Business profile, episode and directory pages (search, filters, sponsored section, sharing) | `/local-spotlight/`, `/podcast/` |
| P1 | New-customer checklist (unlisted, collects nothing) | `/onboarding/` |
| P1 | Elevate OS contract, fixtures, import tool, mock endpoint | [contract](integrations/elevate-os-contract.md) |
| P2 | Home, About, menu and footer updates | |

`/local-spotlight/` stays the directory's address, so existing links keep working. There is no `/directory/` copy and no `/business/payments/` page: merchant services stay as a card on `/business/`.

## Working now, and not yet

| Capability | State |
| --- | --- |
| Pages, menus, structured data, sitemap | Ready; in Preview only |
| The four forms | Tested against a stand-in for GoHighLevel. **Never tested against the real account** |
| Website prices | Approved 2026-12-26; go live with the merge. All other service prices stay private |
| Website plan terms | [Draft](WEBSITE_PLAN_TERMS.md); limits and first term need confirming |
| Interview materials | [Kit](PODCAST_INTERVIEW_KIT.md) ready; the permission form needs an attorney's review |
| Calendar booking | Ready for links; none set |
| Checkout and customer intake | Not built. Needs a billing provider and an approved private intake form |
| Privacy page | Updated for guest applications, website and audit requests, and referral codes |
| Directory and episodes | Templates tested with fixtures; nothing published |
| Elevate OS | File import works. The endpoint is off, and has a mock mode only |

## Decided by the owner, 2026-12-26

Website prices · privacy wording · all services stay listed, including the AI receptionist, dashboards and merchant services · guest benefits · "Elevate Destin for Business" · Date Nights in the Events page and footer instead of the main menu.

## Still open

1. **GoHighLevel setup**, which the owner will do later. Until then, all four forms show the Instagram option.
2. **Website plan terms:** update limits, first term and notice, before the first sale.
3. **Merge approval.**
4. **Before signing up a merchant services customer:** a processor agreement, since the page mentions a commission.
5. **Later:** billing provider, intake form, optional marketing consent on the guest form, durable store and asset host for Elevate OS.

## Known limits

- Rate limits and repeat checks are per server instance, so they slow abuse but don't fully stop it. The workflow should also skip a repeated `eventId`.
- Page content ships in the site's JavaScript. Before publishing many long transcripts, load them per page.

## Next three tasks

1. Approve the merge (it can happen before GoHighLevel is ready).
2. Set up GoHighLevel and test each form in Preview.
3. Record and publish the first three guest interviews, using the interview kit.
