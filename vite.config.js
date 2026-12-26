import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { publicCatalog } from './server/integration/public-catalog.js'

// Only approved prices are built into the site. SHOW_DRAFT_PRICING=1 shows draft prices, labeled as drafts,
// for local review or a preview; production builds ignore it.
const catalog = publicCatalog(JSON.parse(readFileSync(new URL('./content-store/catalog.json', import.meta.url), 'utf8')), {
	showDraft: process.env.SHOW_DRAFT_PRICING === '1',
	production: process.env.VERCEL_ENV === 'production',
})

// Single-entry app. `npm run build` builds the client, then an SSR bundle that
// scripts/prerender.mjs uses to write static HTML for every route (see docs/WEBSITE_EVOLUTION_PLAN.md).
export default defineConfig({
	plugins: [react(), tailwindcss()],
	define: { __CATALOG__: JSON.stringify(catalog) },
	build: {
		// Media lives in /public/media and is referenced by URL; keep the JS lean.
		chunkSizeWarningLimit: 450,
	},
})
