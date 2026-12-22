// Media manifest: Elevate Date Nights property photography.
//
// Every entry is a gallery slot waiting for a real, staged photo (see docs/DATE_NIGHT_MEDIA_GUIDE.md
// for the shot list and the privacy rules: nothing that identifies the home or its location).
// Slots stay invisible on the live site until the photo is delivered, approved, and processed:
//   1. Put the originals in a folder, named as in `source` below.
//   2. Set `approved: true` on each delivered photo.
//   3. npm run media -- --collection date-nights --src "<folder>"
// In development, empty slots show a labeled placeholder on /date-nights/.

const CREDIT = 'Elevate Destin'

const slot = (id, source, alt, extra = {}) => ({
	id, type: 'image', source, alt, caption: null, credit: CREDIT, featured: false,
	approved: false, // set to true once the real photo is in the folder and approved
	...extra,
})

export const dateNightPhotos = [
	slot('dn-hot-tub', 'dn-hot-tub.jpg', 'The private hot tub at dusk, steam rising under warm low light', { role: ['og'] }),
	slot('dn-firepit', 'dn-firepit.jpg', 'A crackling firepit with two glasses and a plate of s’mores set out for two'),
	slot('dn-string-lights', 'dn-string-lights.jpg', 'String lights glowing over the private outdoor lounge after dark'),
	slot('dn-cold-plunge', 'dn-cold-plunge.jpg', 'Close-up of the cold plunge, clear water with a scatter of ice'),
	slot('dn-spa-shower', 'dn-spa-shower.jpg', 'The spa shower with folded towels and soft lighting'),
	slot('dn-massage-chair', 'dn-massage-chair.jpg', 'The massage chair with a robe draped over the arm'),
	slot('dn-interior', 'dn-interior.jpg', 'The interior lounge set for the evening, with the LED candle fireplace glowing'),
	slot('dn-charcuterie', 'dn-charcuterie.jpg', 'A charcuterie board with fresh strawberries, seen from above'),
]

export default { collection: 'date-nights', photos: dateNightPhotos, videos: [] }
