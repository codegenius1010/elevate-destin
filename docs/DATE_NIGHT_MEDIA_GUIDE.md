# Date Nights: Media Guide

The Date Nights pages currently use typography and color instead of photography, because no approved property photos exist yet. The share image is a branded graphic (`design/date-nights-og/make-og.mjs` → `public/images/date-nights-og.jpg`) until the hot tub photo is processed. This guide covers what to shoot and the rules for publishing it.

## Hard rules

1. **Nothing that identifies the home or its location.** That means:
   - no exterior shots of the house, driveway, street, house number, mailbox, gate, or vehicles and plates
   - no neighboring homes, and no distinctive skyline or waterline that would pinpoint the lot
   - no views out of windows that reveal the street
2. **No personal or family items in frame:** photos, kids' items, mail, calendars, school or custody schedules, and so on. Stage every shot.
3. **No boudoir imagery on elevatedestin.com.** All boudoir portfolio work stays on Second Skin Boudoir's site and channels. We link to them; we don't host it.
4. **Guests appear only with written, specific consent** (a model release for marketing). A booking-time photo consent covers delivering photos to the couple, not marketing.
5. **Strip metadata.** Run every file through `npm run media`, which removes EXIF, GPS, and XMP. Phone photos carry GPS by default. **Never upload originals directly.**
6. Show amenities only once they are installed and approved (`approved: true` in `src/content/date-nights.js`).

## Gallery shot list (the /date-nights/ photo slots)

Each slot is already listed in `src/content/media/date-nights.js`. Name the file exactly as below, shoot **horizontal (3:2), at least 2400 × 1600 px**, JPG, and keep the subject centered so a 3:2 card crop and the 1200 × 630 share crop both work. Empty slots never show on the live site; in `npm run dev` they appear as labeled placeholders.

| File | Shot | Notes |
| --- | --- | --- |
| `dn-hot-tub.jpg` | Hot tub at dusk, steam, warm low light, tight crop | Also becomes the share image (`role: og`) and can be the landing hero |
| `dn-firepit.jpg` | Firepit close-up with two glasses and s'mores | Glasses, not bottles with labels |
| `dn-string-lights.jpg` | String lights over the outdoor lounge at blue hour | No rooflines, neighbors, or skyline |
| `dn-cold-plunge.jpg` | Cold plunge detail: clear water, a scatter of ice | |
| `dn-spa-shower.jpg` | Spa shower with folded towels, soft light | No toiletries with brand labels |
| `dn-massage-chair.jpg` | Massage chair with a robe draped over the arm | |
| `dn-interior.jpg` | Interior lounge set for the evening, LED candle fireplace glowing | No windows that show the street, no personal items |
| `dn-charcuterie.jpg` | Charcuterie board and strawberries from above | |

To publish: put the files in one folder, set `approved: true` on each delivered entry, then run `npm run media -- --collection date-nights --src "<folder>"` and `npm run check`.

## Other shots (models or staged)

| Shot | Use |
| --- | --- |
| Hot tub at dusk, steam, candle and LED glow (tight crop, no surroundings) | Landing hero, Fire & Ice |
| Cold plunge detail, water and ice texture (after installation) | Fire & Ice |
| Firepit close-up with two mugs or glasses | Fire & Ice, Signature |
| Robes, towels, and slippers styled on a bench | Amenities |
| Interior lounge with the charcuterie and strawberries set out | Signature Evening |
| Charcuterie board, overhead | Add-on |
| Projector "firepit cinema" glow (no identifiable screen content) | Add-on |
| Hands, silhouettes, and backs of heads for couple moments | Throughout (low-risk for consent) |

Shoot horizontally at 2400px or wider for heroes and 1600px for cards, and leave room for text on the left or right.

## Adding Date Nights media

1. Create the manifest `src/content/media/date-nights.js`, following the White Social manifest pattern, with `approved` flags and alt text.
2. Register it in `src/content/index.js` → `mediaManifests`.
3. Run `npm run media -- --collection date-nights --src "<folder>"`.
4. Reference the ids in `date-nights.js`, for example `hero.image`, a package's `image`, and `divisions` in `site.js` (the Date Nights card image is currently `null`).
5. Run `npm run check`. The leak scan and the alt-text checks must pass.

## Second Skin Boudoir

- Use their name and link only as they approve. Set `photographyPartner.url` in `date-nights.js` once they confirm it.
- Use only logo and portfolio previews they explicitly provide for web use. Never use boudoir images.
- Track outbound clicks with `second_skin_referral`. This is already wired up and activates once the URL is set.
