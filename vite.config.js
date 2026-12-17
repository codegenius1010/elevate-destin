import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Single-entry app. `npm run build` builds the client, then an SSR bundle that
// scripts/prerender.mjs uses to write static HTML for every route (see docs/WEBSITE_EVOLUTION_PLAN.md).
export default defineConfig({
	plugins: [react(), tailwindcss()],
	build: {
		// Media lives in /public/media and is referenced by URL; keep the JS lean.
		chunkSizeWarningLimit: 450,
	},
})
