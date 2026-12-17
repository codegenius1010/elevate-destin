// Media manifest: The White Social (December 12, 2026)
//
// This is the editorial source of truth for every photo and video of the event.
// - `source` is the original file name in the photographer's delivery folder.
// - Only entries with `approved: true` are processed into /public/media and shown.
// - `featured: true` marks images used outside the gallery (homepage, cards).
// - Array order = gallery display order.
// - `role` places an image in a page section ('hero', 'charity', 'og').
// After editing, run: npm run media -- --src "<path to delivery folder>"
// See docs/MEDIA_ASSET_GUIDE.md.

const PHOTO_CREDIT = 'Breanne Ponack Photography'

const photo = (n, alt, extra = {}) => ({
	id: `ws-${String(n).padStart(2, '0')}`,
	type: 'image',
	source: `Elevate_White_Party_2026-${String(n).padStart(2, '0')}.jpg`,
	alt,
	caption: null,
	credit: PHOTO_CREDIT,
	featured: false,
	approved: true, // Delivered in the "Ready" folder; set to false to pull an image from the site.
	...extra,
})

export const whiteSocialPhotos = [
	photo(10, 'A large group of guests dressed in white posing together in front of the stage at The White Social', { featured: true, role: ['hero', 'og'], caption: 'The White Social crew' }),
	photo(19, 'Guests in white dancing under stage lights with the Elevate logo glowing on the screen behind them', { featured: true, role: ['hero'] }),
	photo(24, 'The DJ booth framed by lighting trusses, with the Elevate logo lit up on the screen', { featured: true }),
	photo(3, 'Two friends in white throw their arms up and laugh in a teal hallway'),
	photo(1, 'Two guests in white sit on a lit staircase, one striking a playful pose'),
	photo(2, 'Two friends in white smiling on a staircase lit with warm string lights'),
	photo(6, 'Two friends smiling cheek to cheek in front of a pile of donated toys', { featured: true, role: ['charity'], caption: 'Guests brought new toys for local kids' }),
	photo(7, 'Two guests smiling in front of toys collected for the holiday toy drive', { role: ['charity'] }),
	photo(20, 'Three friends in white shirts and tops smiling together in a hallway', { featured: true }),
	photo(37, 'Two friends in white tops posing in front of windows with holiday lights'),
	photo(38, 'Two friends smiling together, one in a white corset top and one in a white tie-front blouse'),
	photo(27, 'A man in a white shirt and cap posing with a friend in a white jacket'),
	photo(26, 'A DJ in a white cap and headphones mixing at the decks in front of the Elevate visuals', { featured: true, caption: 'Music by IZECK (@izeckmusicofficial) and DJTYPER (@djtyper)' }),
	photo(32, 'Two DJs in white working the decks side by side', { caption: 'Music by IZECK (@izeckmusicofficial) and DJTYPER (@djtyper)' }),
	photo(23, 'A DJ in a white cap holds his headphones to one ear, lit by projected visuals'),
	photo(25, 'A DJ in a green cap at the decks, the Elevate logo glowing behind him'),
	photo(28, 'The host speaks into a microphone in front of the DJ booth'),
	photo(33, 'Guests dancing together on the floor in front of the stage'),
	photo(34, 'Four friends lean in for a selfie in the dining room'),
	photo(21, 'A guest embraces a smiling man in a white shirt'),
	photo(22, 'A couple in white hugging and smiling in a hallway'),
	photo(35, 'Two friends in black and white shearling jackets posing together'),
	photo(36, 'Two friends with drinks smiling, one in a white faux-fur hat'),
	photo(39, 'Two friends posing on a wooden floor, one in a shimmering white dress'),
	photo(40, 'Two friends in faux-fur coats smiling together'),
	photo(41, 'Two friends in faux-fur coats laughing and posing'),
	photo(43, 'A man in a white shirt and a woman in a white jumpsuit smiling together'),
	photo(44, 'A man in a white shirt and a woman in a white dress posing in the dining room'),
	photo(45, 'Two friends in white sweaters and satin smiling in the dining room'),
	photo(14, 'Two friends in white laughing together in a teal hallway'),
	photo(15, 'Two friends in white sharing a laugh'),
	photo(16, 'Two friends in white dresses posing against a teal wall'),
	photo(17, 'Two friends hugging and laughing, one in a white lace dress'),
	photo(18, 'Three friends in white laughing together in a hallway'),
	photo(8, 'Two friends in white posing in front of a decorated Christmas tree'),
	photo(9, 'Two friends in white dancing in front of a Christmas tree'),
	photo(11, 'Two friends posing on the deck under string lights'),
	photo(12, 'A guest in an off-the-shoulder white dress glances over her shoulder'),
	photo(13, 'A guest in a white satin dress leans against a teal doorway'),
	photo(4, 'Two friends in white cheering with arms raised in a hallway'),
	photo(5, 'A guest in a white corset top and puff sleeves poses in a doorway'),
	photo(29, 'A smiling guest brushes her hair back while holding a glass of wine'),
	photo(30, 'A guest in a black dress raises a glass of white wine and smiles over her shoulder'),
	photo(31, 'A guest in a black dress smiles while holding a glass of white wine'),
	photo(42, 'A photographer kneels with her camera beside a lit Christmas tree near the stage', { caption: 'Behind the lens' }),
]

export const whiteSocialVideos = [
	{
		id: 'ws-highlight-reel',
		type: 'video',
		source: 'VID_20261216_093031_619.mp4',
		title: 'The White Social highlight reel',
		alt: 'Highlight reel from The White Social: guests dancing and DJs playing under lights, with the Elevate logo on screen',
		caption: 'The night in 30 seconds',
		credit: null, // Add the editor's name if they would like credit.
		posterAt: 9, // seconds into the clip to grab the poster frame
		posterImage: 'ws-19', // optional: use an approved photo as the poster instead
		featured: true,
		approved: true,
	},
	{
		id: 'ws-dance-floor',
		type: 'video',
		source: 'Dancing_White_Party_2026.mp4',
		title: 'On the dance floor',
		alt: 'Guests dancing together on the dance floor at The White Social',
		caption: 'On the dance floor',
		credit: null,
		posterAt: 2,
		featured: false,
		approved: true,
	},
]

export default { collection: 'events/white-social-2026', photos: whiteSocialPhotos, videos: whiteSocialVideos }
