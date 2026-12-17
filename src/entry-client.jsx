import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App.jsx'
import { content } from './content/index.js'
import { normalizePath, resolveRoute } from './routes.jsx'
import { initAnalytics } from './lib/analytics.js'
import { isDev } from './lib/env.js'
import { SERIF_FONT } from './lib/seo.js'
import './styles/site.css'

// The dev server has no prerendered HTML, so it loads article bodies itself. Production never does:
// `import.meta.env.DEV` is false there and the import is dropped from the bundle.
const ready = import.meta.env.DEV
	? import('./content/blog/generated/bodies.js').then((m) => { content.blogBodies = m.default })
	: Promise.resolve()

ready.then(() => {
	// The build date is embedded by the prerenderer so upcoming/past decisions match the HTML exactly.
	const data = JSON.parse(document.getElementById('ed-data')?.textContent || '{}')
	const now = data.now ?? Date.now()
	const urlPath = normalizePath(window.location.pathname)
	// 404.html is served for unknown URLs; render the not-found page there whatever the URL is.
	const path = data.path === '/__not-found__/' ? data.path : urlPath
	// In development, add ?preview to a URL to see draft content.
	const includeDrafts = isDev && new URLSearchParams(window.location.search).has('preview')
	const route = resolveRoute(path, content, { now, includeDrafts })
	const root = document.getElementById('root')
	const app = <App route={route} content={content} now={now} path={path} />

	// Hydrate only HTML prerendered for this exact page (a host's SPA fallback may serve another page's HTML).
	if (root.firstElementChild && data.path === path) {
		hydrateRoot(root, app)
	} else {
		// Dev server (no prerendered HTML): render on the client and set the title.
		createRoot(root).render(app)
		document.title = route.meta.title ?? document.title
		if (route.meta.fonts?.includes('serif')) document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${SERIF_FONT}" />`)
	}
})
initAnalytics()
