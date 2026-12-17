// Local Spotlight: business profiles.
// Publish real profiles only, with the owner's approval of the text and photos.
// Each published profile generates /local-spotlight/<slug>/.
// Category pages are not generated; categories appear as filters only when profiles use them.
//
// Profile shape:
// {
//   slug: '',
//   status: 'draft' | 'published',
//   name: '',
//   category: 'restaurants-dining',          // one of spotlightCategories ids
//   city: 'Destin',
//   logo: null, cover: null,                 // '/media/businesses/<slug>/cover.webp'
//   owner: { name: '', bio: '', photo: null },
//   story: [],                               // paragraphs
//   description: '',                         // one or two sentences for cards and SEO
//   address: null,                           // public business address only
//   website: null, phone: null, email: null,
//   socials: [{ label: 'Instagram', url: '' }],
//   episodes: [],                            // podcast episode slugs
//   videos: [], photos: [],                  // { src, alt, credit }
//   featured: false,
//   sponsored: false,                        // true = paid placement; shows a disclosure label
//   seo: { title: null, description: null },
// }

export const spotlightCategories = [
	{ id: 'restaurants-dining', label: 'Restaurants and Dining' },
	{ id: 'health-wellness', label: 'Health and Wellness' },
	{ id: 'fitness', label: 'Fitness' },
	{ id: 'beauty-lifestyle', label: 'Beauty and Lifestyle' },
	{ id: 'shopping', label: 'Shopping' },
	{ id: 'entertainment', label: 'Entertainment' },
	{ id: 'coastal-experiences', label: 'Coastal Experiences' },
	{ id: 'professional-services', label: 'Professional Services' },
	{ id: 'real-estate-home', label: 'Real Estate and Home Services' },
]

export const businesses = []
