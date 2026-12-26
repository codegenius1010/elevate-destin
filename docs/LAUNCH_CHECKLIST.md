# Launch Checklist (website)

Date Nights has its own checklist: [DATE_NIGHT_LAUNCH_CHECKLIST.md](DATE_NIGHT_LAUNCH_CHECKLIST.md). The site can launch now with Date Nights in its current **coming-soon / priority list** state.

## Blocking: needs the owner

- [ ] **Choose the host** (Netlify or Cloudflare Pages recommended; both read `public/_redirects`). Build command: `npm run build`. Output folder: `dist`. Node 20+.
- [ ] **Form endpoint**: create one (Formspree, Web3Forms, Basin, or a GoHighLevel webhook) and set `VITE_FORM_ENDPOINT`. Optionally set one per form, including `VITE_FORM_ENDPOINT_DATE_NIGHTS`. Send a test submission from each form. Until this is done, forms show a contact card, which is safe but captures fewer leads.
- [ ] **Instagram community invite**: confirm `https://ig.me/j/ENzCLTbCvCcuTiFY/` (carried over from the old site) still opens the group. It's set in `src/content/site.js`.
- [x] **Confirm White Social credits**: Breanne Ponack Photography (@breanneponackphotography) and DJs IZECK (@izeckmusicofficial) and DJTYPER (@djtyper), linked to their Instagram profiles.
- [ ] **Photo approval**: the 45 photos and 2 videos in the "Ready" folder are published. Confirm that everyone pictured is OK with web use (see the checklist in `MEDIA_ASSET_GUIDE.md`).
- [ ] **NYE 2026 details**: the page currently says "private residence in Destin" and "details to be announced." Update `events.js` only with confirmed details. Never add the address.

## Business and podcast launch: needs the owner

Setup steps: [BUSINESS_AND_PODCAST_SETUP.md](BUSINESS_AND_PODCAST_SETUP.md). Open decisions: [PROGRESS.md](PROGRESS.md).

- [ ] GoHighLevel fields, pipelines and two workflows built
- [ ] Variables set in Preview, and one test of each form checked in GoHighLevel
- [x] Privacy page wording updated
- [x] Website prices approved
- [ ] [Website plan terms](WEBSITE_PLAN_TERMS.md) confirmed, before the first sale
- [ ] Merge approved, variables copied to Production, one live test of each form

**Roll back:** in Vercel, open the previous production deployment and choose Instant Rollback, then revert the merge commit. To turn off only the forms, empty their `VITE_FORM_ENDPOINT_*` variable and redeploy.

## Recommended before launch

- [ ] `VITE_GA_MEASUREMENT_ID` set, and key events marked (see `SEO_AND_ANALYTICS.md`)
- [ ] `VITE_CONTACT_EMAIL` set (shown as a fallback contact)
- [ ] ECCAC website URL added to `initiatives.js` (only with their OK), plus confirmed toy-drive results if you want to share them
- [ ] Podcast: confirm the show name ("Beyond the Beach: An Elevate Destin Podcast"), and show artwork
- [ ] Review the copy on `/about/` and `/privacy/`, and have the privacy page reviewed by a professional if you collect leads at scale

## Technical checks (run every deploy)

```sh
npm ci
npm run check     # build + tests: content rules, forms, Elevate OS contract, booking engine, built-site leaks, links, alt text, titles
```

The tests fail on any of these:

- A duplicate title or missing canonical
- A broken internal link or missing media file
- An image with no alt text
- A draft page in `dist/` or the sitemap
- Private strings in the built site (addresses, cost and margin keys, internal estimates)

## After deploy

- [ ] Visit `/white-social/` and confirm it lands on `/events/white-social-2026/`
- [ ] Share the home page and the White Social recap in an Instagram DM or Facebook post to check the previews
- [ ] Submit `sitemap.xml` in Google Search Console
- [ ] Spot-check on a phone: the menu, gallery lightbox, video playback, and a form
- [ ] Rebuild and redeploy after Dec 31 2026, so NYE moves to "past" and the homepage updates (or schedule a daily rebuild on the host)

## Content to gather next

| Item | For |
| --- | --- |
| NYE graphic or photo, and confirmed details | NYE event page and homepage |
| Toy-drive delivery photos (with ECCAC permission) and totals | Community impact |
| Sponsor names, logos, and written approval | White Social recap |
| Podcast artwork and platform links | `/podcast` |
| First spotlight interviews | `/local-spotlight` |
| Approved service pricing, if you ever want it public | `/business` |
| Date Nights property photography | See `DATE_NIGHT_MEDIA_GUIDE.md` |
