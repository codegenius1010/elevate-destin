// Media manifest: licensed Envato Elements stock for blog post headers and share images.
// Licensed 2026-12-22 to the project "elevatedestin.com" (Envato project licence; no visible credit required).
// The originals are in the Envato account's Downloads and can be downloaded again at any time.
//
// Rules for this collection (see docs/MEDIA_ASSET_GUIDE.md):
//   - Never on the Date Nights pages: those are reserved for real photos of the property.
//   - Alt text names a place only when the Envato item itself names it AND we checked the frames.
//   - Never caption stock as a specific restaurant, spa or charter, or as an Elevate event.
// Stills marked "frame from" were pulled from licensed drone video (the footage is also usable for social clips).
//
//   npm run media -- --collection blog-stock --src "<folder with the originals below>"

const envato = (uuid, type = 'photos') => `https://app.envato.com/${type}/${uuid}`

export const blogStockPhotos = [
	// ── Real places (location confirmed in the Envato title/tags and by eye) ──
	{ id: 'bs-crab-island', source: 'crab-island.jpg', alt: 'Aerial view of boats gathered at Crab Island beside the Destin bridge', license: envato('0b70c08d-7b66-453e-8a06-adb517e596c2', 'stock-video'), note: 'frame from video' },
	{ id: 'bs-harborwalk', source: 'harborwalk.jpg', alt: 'Aerial view of HarborWalk Village and the Emerald Grand on the Destin harbor', license: envato('c9290e02-9afb-49f4-91b0-b9251dbf94c6', 'stock-video'), note: 'frame from video' },
	{ id: 'bs-destin-harbor-pass', source: 'destin-harbor-pass.jpg', alt: 'Aerial view over Destin toward the harbor, Norriego Point and the Gulf of Mexico', license: envato('4a3318f8-0eb2-4fd2-86c5-69fc1f0b0208', 'stock-video'), note: 'frame from video, light color grade' },
	{ id: 'bs-destin-inlet', source: 'destin-inlet.jpg', alt: 'The East Pass and the Destin skyline seen from across the water', license: envato('0ca375e9-5ae9-4a28-9db5-505446000a0f', 'stock-video'), note: 'frame from video' },
	{ id: 'bs-pcb-pier-sunset', source: 'pcb-pier-sunset.jpg', alt: 'A fishing pier in Panama City Beach at sunset', license: envato('dccdc2d1-ed61-420a-8ed0-67c4ef56d13c', 'stock-video'), note: 'frame from video' },
	{ id: 'bs-seaside-30a', source: 'seaside-30a.jpg', alt: 'Aerial view of Seaside on 30A, with blue beach umbrellas and the emerald Gulf', license: envato('58cff577-ab0c-4cfe-8006-1001ff476d61', 'stock-video'), note: 'frame from video' },
	{ id: 'bs-pensacola-pier', source: 'pensacola-pier.jpg', alt: 'Pensacola Beach Gulf Pier reaching into green water', license: envato('94705118-6f00-4c71-98c8-208b359802da', 'stock-video'), note: 'frame from video' },
	{ id: 'bs-pensacola-downtown', source: 'pensacola-downtown.jpg', alt: 'Aerial view of downtown Pensacola and the bay at sunset', license: envato('b2cff1be-9581-4f7a-ba80-eed4cb8d0624') },
	{ id: 'bs-pensacola-beach', source: 'pensacola-beach-aerial.jpg', alt: 'Aerial view of Pensacola Beach, a long white barrier island beside turquoise water', license: envato('4b359566-965d-4635-a0b2-ce43f7a36d9f') },
	{ id: 'bs-destin-umbrellas-aerial', source: 'destin-umbrellas-aerial.jpg', alt: 'Beach umbrellas on white sand beside emerald water in Destin, from above', license: envato('4b2dc0ec-348c-4738-b511-9f132dd775c9') },
	{ id: 'bs-destin-umbrellas', source: 'destin-umbrellas-chairs.jpg', alt: 'Beach umbrellas and chairs on a quiet Destin beach', license: envato('84bf9b3f-ca84-488b-90f3-5fcb9da49487') },
	// ── General scenes (no place is named or implied) ──
	{ id: 'bs-bridge-sunset', source: 'bridge-sunset.jpg', alt: 'Sunset behind a long bridge, with jet skis tied up at a dock', license: envato('f6c2c4c0-36d7-42ff-a5de-ab475acbad16', 'stock-video'), note: 'frame from video; probably the Destin bridge but not named by the seller, so the alt text does not name it' },
	{ id: 'bs-couple-hands-sunset', source: 'couple-hands-sunset.jpg', alt: 'A couple walking barefoot on the sand at sunset, holding hands', license: envato('a7737b17-7c27-402f-9963-2f571cdc7771') },
	{ id: 'bs-couple-silhouette', source: 'couple-silhouette-dusk.jpg', alt: 'A couple walking along the shoreline at dusk', license: envato('394479b8-ccb6-48c0-8743-622cabd11fe3') },
	{ id: 'bs-beach-picnic', source: 'beach-picnic.jpg', alt: 'A couple sharing a sunset picnic on a blanket by the water', license: envato('42adbfb8-9bc2-4149-9f29-3141c82b9b67') },
	{ id: 'bs-candlelit-dinner', source: 'candlelit-dinner.jpg', alt: 'A couple toasting with white wine over a candlelit dinner', license: envato('81f310b3-8f07-4d2f-ad9b-8f8bd621abe5') },
	{ id: 'bs-dinner-night', source: 'dinner-night.jpg', alt: 'A couple at dinner in a warmly lit restaurant at night', license: envato('6011b140-cc91-45b7-ba3b-aa1161fbeef2') },
	{ id: 'bs-couple-boat-sunset', source: 'couple-boat-sunset.jpg', alt: 'A couple watching the sunset from the deck of a sailboat', license: envato('0b6ff9c1-cdf9-471e-9987-0d2af18c7eb2') },
	{ id: 'bs-couples-massage', source: 'couples-massage.jpg', alt: 'A couple relaxing side by side during a couples massage', license: envato('6fc7b753-93b9-4481-a31d-3540062cfd72') },
	{ id: 'bs-couples-spa', source: 'couples-spa.jpg', alt: 'A couple sharing a candlelit spa massage', license: envato('9ccaeb30-f2ff-4271-913c-ff489533ce32') },
	{ id: 'bs-palm-lights', source: 'palm-lights.jpg', alt: 'Palm trees wrapped in white holiday lights at night', license: envato('348dd31f-11b4-4f18-8051-37572c06130b') },
	{ id: 'bs-fireworks', source: 'fireworks.jpg', alt: 'Fireworks bursting over the water at night', license: envato('6281cd14-d15e-4f98-a60e-e00cf2c73ff9'), note: 'not taken in Destin; alt text stays generic' },
	{ id: 'bs-receptionist', source: 'receptionist.jpg', alt: 'A receptionist answering the phone at a front desk', license: envato('8a2d8fcd-c762-48b5-8844-d5465646e8fc') },
	{ id: 'bs-cafe-owner', source: 'cafe-owner-tablet.jpg', alt: 'A café owner checking a tablet behind the counter', license: envato('53e5649a-8ac7-4c18-a0a8-8fa26b50c0b5') },
].map((p) => ({ type: 'image', caption: null, credit: null, featured: false, role: ['og'], approved: true, ...p }))

export default { collection: 'blog', photos: blogStockPhotos, videos: [] }
