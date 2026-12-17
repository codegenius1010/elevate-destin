// Podcast episodes. Settings (show name, hosts, platforms) live in site.js → podcastSettings.
// A published episode generates /podcast/<slug>/ and switches the podcast page out of
// its coming-soon state. Use real, recorded interviews only.
//
// Episode shape:
// {
//   slug: 'jane-doe-coastal-coffee',      // URL segment
//   status: 'draft' | 'published',
//   number: 1,
//   title: '',
//   publishedAt: '2027-01-15',
//   guest: { name: '', role: '', photo: '/media/podcast/episodes/<slug>/guest.webp', instagram: '' },
//   business: { name: '', category: 'restaurants-dining', website: '', profile: '<business slug>' },
//   video: { provider: 'youtube', id: '<video id>' },  // or { provider: 'file', src, poster }
//   audioUrl: null,                         // e.g. Spotify/Apple episode link
//   durationMinutes: 45,
//   summary: '',
//   takeaways: [],
//   chapters: [{ time: '00:00', title: '' }],
//   transcript: null,                       // plain text; paragraphs separated by blank lines
//   clips: [{ title: '', url: '' }],        // short-form clips (Reels, TikTok, Shorts)
//   socials: [{ label: 'Instagram', url: '' }],
//   seo: { title: null, description: null },
// }

export const episodes = []
