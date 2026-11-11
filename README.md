# Elevate Destin

## Run locally

```sh
npm install
npm run dev
```

Run `npm run build` to create the production site in `dist/`.

## Before publishing

- Set `INSTAGRAM_GROUP_INVITE_URL` in `src/main.jsx` to the real Instagram group invitation URL. Until it is set, the invitation buttons are disabled and show that the invitation is coming soon.
- Optionally configure Google Analytics with `gtag` to receive the `join_click` event. This event records a link click, not a completed membership.
- The supplied photos are concept imagery. Replace them with genuine event photography when available, and update the accompanying alt text and image note.