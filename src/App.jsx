import React from 'react'
import { SiteContext } from './components/ui.jsx'

/** Root component: renders the resolved route inside the site context. */
export function App({ route, content, now, path }) {
	const { Component, props } = route
	return (
		<SiteContext.Provider value={{ content, now, path }}>
			<Component {...props} />
		</SiteContext.Provider>
	)
}
