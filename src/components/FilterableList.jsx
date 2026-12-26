import React, { useId, useState } from 'react'
import { Search } from 'lucide-react'
import { facet, filterList } from '../lib/list-filter.js'

const PAGE = 24
const MIN_FOR_CONTROLS = 6 // a short list doesn't need a search box

/**
 * A card list with search, category and city filters, and "Show more".
 * items: [{ key, text, category, city, node }], already in the order to show them.
 */
export function FilterableList({ items, noun, categoryLabel, className = 'card-grid' }) {
	const uid = useId()
	const [filters, setFilters] = useState({ search: '', category: '', city: '' })
	const [limit, setLimit] = useState(PAGE)
	const set = (key) => (e) => { setFilters((f) => ({ ...f, [key]: e.target.value })); setLimit(PAGE) }
	const found = filterList(items, filters)
	const categories = facet(items, 'category', categoryLabel)
	const cities = facet(items, 'city')
	const active = Object.values(filters).some(Boolean)
	const count = `${found.length} ${found.length === 1 ? noun.one : noun.many}`
	return (
		<>
			{items.length >= MIN_FOR_CONTROLS && (
				<form className="filters" role="search" aria-label={`Find ${noun.many}`} onSubmit={(e) => e.preventDefault()}>
					<div className="field filters__search">
						<label htmlFor={`${uid}-q`}>Search</label>
						<div><Search size={18} aria-hidden="true" /><input id={`${uid}-q`} type="search" value={filters.search} onChange={set('search')} autoComplete="off" /></div>
					</div>
					{[['category', 'Category', 'All categories', categories], ['city', 'City', 'All cities', cities]].map(([key, label, all, options]) => options.length > 1 && (
						<div className="field" key={key}>
							<label htmlFor={`${uid}-${key}`}>{label}</label>
							<select id={`${uid}-${key}`} value={filters[key]} onChange={set(key)}>
								<option value="">{all}</option>
								{options.map((o) => <option key={o.value} value={o.value}>{o.label} ({o.count})</option>)}
							</select>
						</div>
					))}
				</form>
			)}
			<p className={active ? 'filters__count' : 'sr-only'} role="status">{active ? count : ''}</p>
			{found.length > 0
				? <ul className={className}>{found.slice(0, limit).map((i) => <li key={i.key}>{i.node}</li>)}</ul>
				: <div className="empty-state"><p>Nothing matches that yet.</p><button type="button" className="btn btn--outline" onClick={() => setFilters({ search: '', category: '', city: '' })}>Clear filters</button></div>}
			{found.length > limit && <p className="show-more"><button type="button" className="btn btn--outline" onClick={() => setLimit((l) => l + PAGE)}>Show more</button></p>}
		</>
	)
}
