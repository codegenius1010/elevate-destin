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

	// ── Second pass (2026-12-22) ──
	{ id: 'bs-rosemary-beach', source: 'rosemary-beach.jpg', alt: 'Aerial view of Rosemary Beach on Scenic Highway 30A, with beach walkovers down to the Gulf', license: envato('c8c28fdc-8bb7-482b-b019-ffabd0c9a02c', 'stock-video'), note: 'frame from video at 7.2s; Envato title and tags name Rosemary Beach / 30A' },
	{ id: 'bs-friends-sparklers', source: 'friends-sparklers.jpg', alt: 'Three friends laughing with sparklers on the beach', license: envato('f3988aa2-25b4-4797-be5d-3ab646dd0c51') },
	{ id: 'bs-outdoor-concert', source: 'outdoor-concert.jpg', alt: 'A crowd watching a lit stage at an outdoor concert at night', license: envato('618fa974-d84a-4dcd-a5f3-3b1894ad38d8'), note: 'not a Destin event; alt text stays generic' },
	{ id: 'bs-mardi-gras', source: 'mardi-gras.jpg', alt: 'A Mardi Gras mask and purple, green and gold beads', license: envato('ad647831-5dd7-4101-95b9-41830754b521') },
	{ id: 'bs-winter-beach-walk', source: 'winter-beach-walk.jpg', alt: 'A couple in sweaters walking hand in hand on a quiet beach', license: envato('a0896297-356a-4986-99ce-8f428f942996'), note: 'not taken in Destin; alt text stays generic' },
	{ id: 'bs-fishing-charter', source: 'fishing-charter.jpg', alt: 'A trolling rod on the back of a fishing boat heading offshore', license: envato('360950bb-e2c1-4094-9bfd-74aed9729025'), note: 'not a Destin charter; alt text stays generic' },
	{ id: 'bs-rain-window', source: 'rain-window.jpg', alt: 'Raindrops on a window looking out at the coast', license: envato('3ac64243-34ab-4d53-98a4-634ef23d9f60') },
	{ id: 'bs-pottery-date', source: 'pottery-date.jpg', alt: 'A couple laughing while painting pottery together', license: envato('cff51d83-0047-4415-b63f-208b314e8818') },
	{ id: 'bs-owner-paperwork', source: 'owner-paperwork.jpg', alt: 'A small business owner reviewing statements at her desk', license: envato('8253cc4b-490b-4fae-b1dd-511fa22e095e') },
	{ id: 'bs-contactless-payment', source: 'contactless-payment.jpg', alt: 'A customer tapping her phone to pay at a café counter', license: envato('bc50e366-a9ca-4ae9-b4fc-1f2a7231c7e4') },
	{ id: 'bs-stressed-owner', source: 'stressed-owner.jpg', alt: 'A frustrated shop owner rubbing his eyes in front of a laptop', license: envato('40f16b0a-a7c5-4734-bf3b-35a269857da4') },
	{ id: 'bs-web-design', source: 'web-design.jpg', alt: 'A designer working on a website layout on a laptop', license: envato('7b4b47be-77d7-4350-bd87-d8ddcaef30ec') },
	{ id: 'bs-growth-chart', source: 'growth-chart.jpg', alt: 'A growth chart on a laptop screen', license: envato('73f5aa64-467b-4159-b2b7-22cb499294dc') },
	{ id: 'bs-five-stars', source: 'five-stars.jpg', alt: 'Hands holding a phone showing five stars', license: envato('1ec8dc90-15d2-484f-adad-fe4eac777044') },
	{ id: 'bs-map-search', source: 'map-search.jpg', alt: 'Someone searching a map app for a nearby restaurant', license: envato('0007a284-0369-49ff-9458-673d55c9a6c5') },
	{ id: 'bs-thumbs-down', source: 'thumbs-down.jpg', alt: 'A man giving a thumbs down while holding his phone', license: envato('4d13bf16-5fcd-4c71-822f-fa4ca2365792') },
	{ id: 'bs-phone-map', source: 'phone-map.jpg', alt: 'A hand holding a phone with a map open', license: envato('0be96127-2565-4890-8389-55e34142b8d8') },
	{ id: 'bs-open-sign', source: 'open-sign.jpg', alt: 'A shop owner turning the sign on her door to Open', license: envato('3cb20307-a3c8-4187-880b-6c699606121c') },
].map((p) => ({ type: 'image', caption: null, credit: null, featured: false, role: ['og'], approved: true, ...p }))

export default { collection: 'blog', photos: blogStockPhotos, videos: [] }
