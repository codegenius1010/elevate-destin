// Server entry used only at build time by scripts/prerender.mjs.
import React from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App.jsx'
import { content as siteContent } from './content/index.js'
import { validateContent } from './content/schema.js'
import { listRoutes, normalizePath, resolveRoute } from './routes.jsx'
import { renderHead } from './lib/seo.js'
// Article HTML is server-only: it is rendered into the page but never shipped in the client bundle.
import blogBodies from './content/blog/generated/bodies.js'

export { listRoutes, validateContent, siteContent }

const renderContent = { ...siteContent, blogBodies }

/** Render one URL to { html, head, status }. `content` can be swapped for test fixtures. */
export function render(url, { now = Date.now(), content = renderContent } = {}) {
	const path = normalizePath(url)
	const route = resolveRoute(path, content, { now })
	const html = renderToString(<App route={route} content={content} now={now} path={path} />)
	return { html, head: renderHead(route.meta, content.site), status: route.status, meta: route.meta }
}
