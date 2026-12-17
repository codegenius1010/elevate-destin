// Media manifest: New Year's Eve 2026.
// The cover is original Elevate Destin artwork (design/nye-2026/make-artwork.mjs), not an event photo.
// Replace or add real photos after the party, through the normal approval process (docs/MEDIA_ASSET_GUIDE.md).
//   node design/nye-2026/make-artwork.mjs <folder> && npm run media -- --collection nye-2026 --src <folder>

export const nyePhotos = [
	{
		id: 'nye-artwork',
		type: 'image',
		source: 'artwork.png',
		alt: "Elevate Destin New Year's Eve artwork: fireworks in coral, lilac and champagne around a large 2027",
		caption: null,
		credit: 'Elevate Destin',
		featured: true,
		role: ['og'],
		approved: true,
	},
]

export default { collection: 'events/new-years-eve-2026', photos: nyePhotos, videos: [] }
