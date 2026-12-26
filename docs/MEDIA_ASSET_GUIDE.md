# Media Asset Guide

## Principles

1. **Only approved media is published.** Every photo and video is listed in a manifest with `approved: true|false`. The processing script and the build skip anything that isn't approved. If an approval is withdrawn, set `approved: false` and rerun the script. It removes the files.
2. **Metadata is stripped.** Images are re-encoded by `sharp`, which drops EXIF, XMP, and GPS data. Video is re-encoded with `-map_metadata -1`.
3. **Credit the creator.** Each item carries a `credit`. Credits appear in the gallery, in the lightbox, and in each recap's credits section.
4. **Every image needs alt text.** The build fails without it. Describe what is in the photo; never write "image of."

## Folder layout

```
public/media/events/<collection>/
  photos/<id>-480.webp, -960.webp, -1440.webp (and -2048 for hero images)
  <id>-og.jpg                        1200×630 social share crop
  highlights/<videoId>.mp4, <videoId>-poster.webp
src/content/media/<collection>.js              the manifest (you edit this)
src/content/media/generated/<collection>.js    generated sizes (do not edit)
```

Folders are reserved for upcoming media: `charity/` and `sponsors/` within an event, `podcast/branding`, `podcast/episodes`, and `businesses/<slug>`. Create a folder when you first need it.

## Adding photos from an event

1. Put the **approved** originals in one folder. For White Social 2026 that was `Elevate Destin/Images/White Social/Ready`.
2. Add an entry per file in `src/content/media/<collection>.js`:
   ```js
   { id: 'ws-46', type: 'image', source: 'IMG_1234.jpg', alt: 'Guests in white toasting under string lights',
     caption: null, credit: 'Breanne Ponack Photography', featured: false, approved: true }
   ```
   The White Social manifest uses a `photo(n, alt, { ... })` helper that fills in these fields.
   - `role` (array) places an image: `hero`, `og` (the 1200×630 social share crop), or `charity`.
   - `featured: true` marks images used outside the gallery.
   - Array order is the gallery's display order.
3. Run:
   ```sh
   npm run media -- --collection white-social-2026 --src "C:/…/Ready"
   ```
   Add `--force` to regenerate existing outputs.
4. Reference the ids from content, such as an event's `gallery`, and run `npm run check`.

## Video

- Videos are transcoded to H.264 MP4 (720p, CRF 27, capped bitrate, `faststart`) with a poster image.
- They load only when a visitor clicks play (`preload="none"`), so they don't slow page loads.
- Choose the poster frame with `posterAt` (seconds), or use a photo with `posterImage: '<photo id>'`.
- Keep highlight reels under about 90 seconds. Host long-form video, such as podcast episodes, on YouTube and add the id to content.

## Sizes and budgets

- Hero images: keep sources at 2400px or larger. Gallery images: 1600px or larger.
- Target under 250 KB for the largest WebP of a gallery image. The White Social set averages about 90 KB per file.
- Per-page photo payload is kept low by lazy-loading and responsive `srcset`. The gallery shows 13 images, then a "Show all" button.

## Rights and permissions checklist

- [ ] The photographer has granted web and social use, and the credit line is agreed.
- [ ] No identifiable minors without guardian permission.
- [ ] Anyone who asked not to be posted has been removed.
- [ ] Charity or recipient photos have the organization's permission.
- [ ] Sponsor logos are used with written permission, at the version they supplied.
- [ ] No photos showing a private residence's exterior, street, house number, or neighbors.

## Current inventory

| Collection | Items | Status |
| --- | --- | --- |
| `white-social-2026` | 45 photos, 2 videos | Approved, from the "Ready" folder. Credited to Breanne Ponack Photography. |
| `new-years-eve-2026` | none | Needs an approved announcement graphic or photo. |
| Date Nights | none | Needs property photography; see [DATE_NIGHT_MEDIA_GUIDE.md](DATE_NIGHT_MEDIA_GUIDE.md). |
| Podcast | 1 host photo (`public/images/podcast-host.webp`, 304×440) | Needs show artwork (3000×3000). A larger original of the host photo would look sharper. |
