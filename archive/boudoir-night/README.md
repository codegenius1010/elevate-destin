# Boudoir Night (archived Dec 24 2026)

Removed from the public site at the owner's request. Nothing here is built or deployed to pages.

- `catalog.js`: the package and its collections, the Boudoir Mini add-on, partner links, gift card, and Valentine's offer
- `collections-section.jsx`: the page section that showed the collections, consent, and partner link

The last version of the site that included it is commit `42cdb80` (for example, `git show 42cdb80:src/pages/DateNights.jsx`).

## Bringing it back

1. Copy the entries from `catalog.js` into `src/content/date-nights.js`: `packages`, `addOns`, `settings.photographyPartner`, and the campaigns. Add `'boudoir-night'` to the evening slots in `availabilityTemplate` and to the `packages`/`eligible` lists that need it.
2. Paste `collections-section.jsx` into `PackagePage`, define `partner`, and restore `SECOND_SKIN_REFERRAL` in `src/lib/analytics.js`.
3. Add `'boudoir-night'` to `PACKAGES` in `server/date-nights/priority-list.js`, or the priority list form will reject it.
4. Restore the FAQ wording from `42cdb80`, and remove the `/date-nights/boudoir` redirects in `vercel.json` and `public/_redirects`.
5. Remove the "archived Boudoir Night" test in `tests/build.test.mjs`.
