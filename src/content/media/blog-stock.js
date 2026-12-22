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

	// ── In-body photos (2026-12-22): placed inside posts, not used as headers ──
	{ id: 'bs-jetty-fishing-red-jacket', source: 'bs-jetty-fishing-red-jacket.jpg', alt: 'A man in a red jacket fishing from a concrete jetty as the sun sets over the sea', license: envato('606ef1d6-40c6-4e41-9235-ae3b331b7770') },
	{ id: 'bs-gumbo-shrimp-bowl', source: 'bs-gumbo-shrimp-bowl.jpg', alt: 'A bowl of shrimp gumbo with white rice and fresh herbs on a wooden table', license: envato('b8defdab-7120-4076-9c80-bf385fbf59e8') },
	{ id: 'bs-kids-digging-white-sand', source: 'bs-kids-digging-white-sand.jpg', alt: 'Two kids digging in white sand with toy shovels on a cloudy beach day', license: envato('29afdeb0-fde4-4828-81b7-d9e314d5d744') },
	{ id: 'bs-seafood-boil-oceanview', source: 'bs-seafood-boil-oceanview.jpg', alt: 'Friends sharing a seafood boil of shrimp, crab legs, corn and potatoes on a deck above the beach', license: envato('6debe3a1-bf09-4808-887a-dda996d7bf7f') },
	{ id: 'bs-holiday-lit-boat-dock', source: 'bs-holiday-lit-boat-dock.jpg', alt: 'Two people in Adirondack chairs watching a boat covered in holiday lights at night', license: envato('914f8627-70a1-4bf1-8e64-a7384135a48f'), note: 'not a Destin boat parade; alt text stays generic' },
	{ id: 'bs-ice-skating-string-lights', source: 'bs-ice-skating-string-lights.jpg', alt: 'A couple ice skating hand in hand on an outdoor rink under string lights at night', license: envato('4da3a6c9-7ed5-487e-90d6-9debd6f17cd5'), note: 'not Baytowne on Ice; alt text stays generic' },
	{ id: 'bs-bowling-couple-lanes', source: 'bs-bowling-couple-lanes.jpg', alt: 'A laughing couple holding a bowling ball in a brightly lit bowling alley', license: envato('47f84039-6e86-4e5e-8689-3faa5101e8f2') },
	{ id: 'bs-lightning-gulf-night', source: 'bs-lightning-gulf-night.jpg', alt: 'Two bolts of lightning striking the Gulf off the Florida coast at night', license: envato('30782183-4582-41e3-bf0d-0e2ec85df188'), note: 'Envato title names the Gulf Coast of Florida' },
	{ id: 'bs-gulf-beach-october-quiet', source: 'bs-gulf-beach-october-quiet.jpg', alt: 'An empty white-sand beach and calm turquoise Gulf water under an autumn sky', license: envato('74c7ca72-7aad-44ba-99ba-8cb3b5554ffa'), note: 'Pensacola area per the seller; alt text stays generic' },
	{ id: 'bs-sailboat-golden-hour-sea', source: 'bs-sailboat-golden-hour-sea.jpg', alt: 'A sailboat silhouetted against an orange sunset sky on open water', license: envato('b7262e6b-448d-4c3c-8b90-64a389dc27e4') },
	{ id: 'bs-dune-lake-gulf-aerial', source: 'bs-dune-lake-gulf-aerial.jpg', alt: 'Aerial view of a coastal dune lake flowing through white dunes to the emerald Gulf', license: envato('86f1b309-fcc4-453b-a11e-8dc4d8c1b3f2', 'stock-video'), note: 'frame from video at 4.35s; Stallworth Lake, Santa Rosa Beach per the seller, so not captioned as Topsail Hill' },
	{ id: 'bs-dolphins-leaping-teal', source: 'bs-dolphins-leaping-teal.jpg', alt: 'Two bottlenose dolphins leaping out of clear green water', license: envato('a8207131-2b6c-4643-8022-9b47767669a9'), note: 'taken in Honduras; alt text stays generic' },
	{ id: 'bs-kayaks-gulf-destin-aerial', source: 'bs-kayaks-gulf-destin-aerial.jpg', alt: 'Two people paddling kayaks over clear turquoise Gulf water off Destin, seen from above', license: envato('44ee413f-adb9-40e0-89d4-9fee7b886f25'), note: 'Envato title names Destin, Florida' },
	{ id: 'bs-grayton-beach-coastline-aerial', source: 'bs-grayton-beach-coastline-aerial.jpg', alt: 'Aerial view of Grayton Beach on 30A, with beach houses, dune lakes and turquoise Gulf water', license: envato('b894f727-2766-42b8-a3bc-fe7a8e5b4eb0', 'stock-video'), note: 'frame from video at 3s; Envato title names Grayton Beach, 30A' },
	{ id: 'bs-western-lake-outfall-grayton', source: 'bs-western-lake-outfall-grayton.jpg', alt: 'Western Lake meeting the Gulf at Grayton Beach, with paddleboards on the shore and a red flag flying', license: envato('afa33c0a-bc58-4dcb-b23e-b09596242cfd', 'stock-video'), note: 'frame from video at 2.5s; Envato title names Western Lake, Grayton Beach' },
	{ id: 'bs-wine-glasses-rose-white-row', source: 'bs-wine-glasses-rose-white-row.jpg', alt: 'Rows of rosé, white and red wine poured into glasses at an outdoor tasting', license: envato('8e61e101-4fc7-479c-b594-0aa3fcdcba3a'), note: 'not a 30A festival; alt text stays generic' },
	{ id: 'bs-paddleboard-couple-dusk', source: 'bs-paddleboard-couple-dusk.jpg', alt: 'A couple paddleboarding side by side on calm open water at dusk', license: envato('d27e9d95-0015-4db7-9d30-3abbedf52e40') },
	{ id: 'bs-pcb-resort-beach-aerial', source: 'bs-pcb-resort-beach-aerial.jpg', alt: 'Aerial view of the white-sand beach and high-rise hotels along Panama City Beach', license: envato('efbc68e0-fbd4-4a73-b2b4-b766510ebbe5', 'stock-video'), note: 'frame from video at 5s; Envato title names Panama City Beach' },
	{ id: 'bs-spa-room-plants-two-tables', source: 'bs-spa-room-plants-two-tables.jpg', alt: 'A bright spa treatment room with two massage tables, white linens and potted plants', license: envato('53eaa113-7629-4f3c-b198-890f0d8c7257'), note: 'not a Destin spa; alt text stays generic' },
	{ id: 'bs-couples-room-towels-gray', source: 'bs-couples-room-towels-gray.jpg', alt: 'Two massage tables side by side in a quiet spa room, with folded towels on each', license: envato('be897b59-e5fa-4b23-b590-fb11e3b69b2a'), note: 'not a Destin spa; alt text stays generic' },
	{ id: 'bs-kayak-couple-orange', source: 'bs-kayak-couple-orange.jpg', alt: 'A smiling couple in life vests paddling an orange tandem kayak on calm water', license: envato('f57792bb-74d7-437f-b4f7-4be09d1a2439') },
	{ id: 'bs-pasta-making-couple-kitchen', source: 'bs-pasta-making-couple-kitchen.jpg', alt: 'A couple making fresh pasta together at a kitchen counter', license: envato('64d639b6-79b1-49c5-8c01-352bb96fe636') },

	// ── Round 3 (2026-12-22): date-night keyword update ──
	{ id: 'bs-cruise-deck-tables-sunset-r3', source: 'bs-cruise-deck-tables-sunset-r3.jpg', alt: 'Tables and wicker chairs on the covered deck of a cruise boat at sunset over calm water', license: envato('b846221c-e261-4c85-a892-916a77577f84'), note: 'not SOLARIS; alt text stays generic' },
	{ id: 'bs-waterfront-dinner-table-sunset-r3', source: 'bs-waterfront-dinner-table-sunset-r3.jpg', alt: 'A waterfront dinner table set with candle lanterns and wine glasses at sunset', license: envato('9f49a8fc-4bdd-4287-a6cb-68447a28940a'), note: 'taken in Curaçao; alt text stays generic' },
	{ id: 'bs-pensacola-downtown-aerial-r3', source: 'bs-pensacola-downtown-aerial-r3.jpg', alt: 'Aerial view over the brick buildings of historic downtown Pensacola on a sunny day', license: envato('9a307408-9141-4c37-a328-accd851b4d37', 'stock-video'), note: 'frame from video at 3s (chosen to avoid a hotel sign); Envato title names downtown Pensacola' },
	{ id: 'bs-emerald-coast-sunset-beach-walk-r3', source: 'bs-emerald-coast-sunset-beach-walk-r3.jpg', alt: 'Aerial view of a couple walking a white-sand Gulf beach on the Emerald Coast as the sun sets over the water', license: envato('432a154f-ccb3-403a-8233-dd26e68b26c8', 'stock-video'), note: 'frame from video at 9.2s; tagged Destin and Panama City Beach, so alt says Emerald Coast' },
	{ id: 'bs-destin-harbor-pink-sunset-boats-r3', source: 'bs-destin-harbor-pink-sunset-boats-r3.jpg', alt: 'Boats crossing Destin Harbor under a pink sunset sky, with white dunes and a bridge beyond', license: envato('15097748-5f0e-422a-ae2a-5a05ff93b375', 'stock-video'), note: 'frame from video at 11.1s; Envato item tagged Destin, frame matches the harbor' },
	{ id: 'bs-okaloosa-island-pier-aerial-r3', source: 'bs-okaloosa-island-pier-aerial-r3.jpg', alt: 'Aerial view of the beach on Okaloosa Island in Fort Walton Beach, with the Okaloosa Island Fishing Pier in the distance', license: envato('b6502a6e-4f31-4c37-a857-ffa668785147', 'stock-video'), note: 'frame from video at 5.3s; Envato title names Fort Walton Beach / Okaloosa Island Fishing Pier' },
	{ id: 'bs-couple-toast-sunset-table-r3', source: 'bs-couple-toast-sunset-table-r3.jpg', alt: 'A couple toasting with red wine at a table set for dinner by the water at sunset', license: envato('e960e8b2-0652-4c4f-8e47-4b3944749ddf'), note: 'not a named restaurant; alt text stays generic' },
].map((p) => ({ type: 'image', caption: null, credit: null, featured: false, role: ['og'], approved: true, ...p }))

export default { collection: 'blog', photos: blogStockPhotos, videos: [] }
