# Growth platform: progress

Updated 2026-12-26. Branch `website-growth-platform`, which includes `business-page-services`. **Not merged, and not in production.**

## Built

| Priority | Item | Where |
| --- | --- | --- |
| P0 | Consultation, website request, growth audit and guest forms, delivered to GoHighLevel | `api/`, `server/`, `src/content/forms.js` |
| P0 | Website plans page, with prices locked until approved | `/business/websites/`, `content-store/catalog.json` |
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
| Prices | Hidden. Preview can show drafts with `SHOW_DRAFT_PRICING=1` |
| Calendar booking | Ready for links; none set |
| Checkout and customer intake | Not built. Needs a billing provider and an approved private intake form |
| Directory and episodes | Templates tested with fixtures; nothing published |
| Elevate OS | File import works. The endpoint is off, and has a mock mode only |

## Owner decisions

1. **Prices:** approve $99 and $149 with no standard setup fee, plus the written scope, update limits and cancellation terms.
2. **Privacy page:** it should mention guest applications in GoHighLevel, website and audit requests, and referral codes. Not changed. Marketing consent on the guest form waits on this.
3. **Services to offer now:** the AI receptionist, and dashboards and integrations, are listed as available. Merchant services too; the plan suggests holding it until a processor is approved.
4. **Guest benefits:** the plan's list of clips and other deliverables is hidden until you confirm you can provide it (`guestOffer` in `site.js`).
5. **Name and menu:** "Elevate Destin for Business", and Date Nights moving from the main menu to the Events page and footer.
6. **Later:** billing provider, intake form, durable store and asset host for Elevate OS.

## Known limits

- Rate limits and repeat checks are per server instance, so they slow abuse but don't fully stop it. The workflow should also skip a repeated `eventId`.
- Page content ships in the site's JavaScript. Before publishing many long transcripts, load them per page.

## Next three tasks

1. Set up GoHighLevel and test each form in Preview.
2. Decide prices and privacy wording, then approve the merge.
3. Record and publish the first three guest interviews with their profiles.
