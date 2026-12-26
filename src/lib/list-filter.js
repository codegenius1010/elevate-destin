// Search, filter and sort for the directory and episode lists. Pure functions, so they're easy to test.
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** `items`: [{ text, category, city, … }]. Every word in the search must appear somewhere in `text`. */
export function filterList(items, { search = '', category = '', city = '' } = {}) {
	const words = norm(search).split(/\s+/).filter(Boolean)
	return items.filter((i) => (!category || i.category === category) && (!city || i.city === city) && words.every((w) => norm(i.text).includes(w)))
}

/** Distinct values with a count, in label order. */
export function facet(items, key, label = (v) => v) {
	const counts = new Map()
	for (const i of items) if (i[key]) counts.set(i[key], (counts.get(i[key]) ?? 0) + 1)
	return [...counts].map(([value, count]) => ({ value, label: label(value), count })).sort((a, b) => a.label.localeCompare(b.label))
}
