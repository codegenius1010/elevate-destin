// Business services and the categories they appear in on /business/ and its service pages.
// status: 'available' | 'hidden'  (set 'hidden' to pause a service; the page, form, and structured data follow)
// Never add pricing, savings claims, rates, or partner names until approved in writing.
// The order on the website comes from `serviceGroups` below, and each group's `page` is where its
// services are described in full.

export const services = [
	{
		id: 'websites',
		status: 'available',
		icon: 'monitor',
		title: 'Website Development',
		summary: 'A modern website that explains what you do and makes the next step obvious.',
		gets: ['Custom design for your brand', 'Fast, mobile-first and search-ready pages', 'Click-to-call, lead forms and online booking', 'Clear pages for the services you want to sell'],
		benefits: ['Visitors can call, book or ask a question from their phone', 'Your business looks as good online as it does in person', "Every inquiry goes somewhere you'll see it"],
		page: null,
	},
	{
		id: 'merchant-services',
		status: 'available',
		icon: 'credit-card',
		title: 'Merchant Services',
		summary: 'Payment options that fit your business, and a free look at what you pay to process cards today.',
		gets: ['Complimentary processing cost review', 'In-store, online and mobile payment options', 'Straightforward guidance, no pressure'],
		benefits: ['You see your real cost in plain English', 'You can compare options before changing anything', "If your current setup is fair, we'll tell you"],
		note: 'If you switch to a processor we introduce, Elevate may earn a commission.',
		page: null,
	},
	{
		id: 'social-media',
		status: 'available',
		icon: 'clapperboard',
		title: 'Social Media Marketing',
		summary: 'Consistent posts that show your real work, your team and your place in the community.',
		gets: ['Content strategy and a monthly calendar', 'Short-form video and photography', 'Captions, publishing and community management', 'Your approval before posts go live'],
		benefits: ['Your page looks active when a customer checks you out', 'One planned shoot can supply weeks of content', 'You stay in control without having to think of what to post'],
		page: null,
	},
	{
		id: 'local-seo',
		status: 'available',
		icon: 'map-pin',
		title: 'Local SEO',
		summary: 'Help nearby customers find you on Google and feel confident calling.',
		gets: ['Google Business Profile setup and improvements', 'Regular profile posts and photos', 'Help responding to reviews', 'Consistent business details across major listings', 'Tracking for the searches that matter to you'],
		benefits: ['Customers see the right hours, services and phone number', 'An active, accurate profile builds trust before the first call', 'You know how people are finding you, not just that they are'],
		page: null,
	},
	{
		id: 'ai-automation',
		status: 'available',
		icon: 'sparkles',
		title: 'AI and Business Automation',
		summary: "Follow up with every lead, even when you're on a job or closed for the day.",
		gets: ['Missed-call text-back', 'Automatic replies to website inquiries', 'Online booking with reminders', 'Review requests after a completed job', 'A simple monthly report'],
		benefits: ['Callers hear from you while they still need help', 'Customers can book without phone tag', 'Reminders help cut down on no-shows', 'You see which leads came in and what happened to them'],
		page: null,
	},
	{
		id: 'website-management',
		status: 'available',
		icon: 'server',
		title: 'Website Management',
		summary: 'We look after your site while you run your business.',
		gets: ['Reliable hosting', 'Updates, backups and maintenance', 'Regular checks that your site and forms are working', 'Small content changes when you need them'],
		benefits: ['Problems can be caught before a customer has to tell you', 'Hours, services and photos stay current', 'You have someone to ask, instead of another login to figure out'],
		page: null,
	},
	{
		id: 'estimate-follow-up',
		status: 'available',
		icon: 'clipboard-check',
		title: 'Estimate Follow-Up',
		summary: "Friendly check-ins on the quotes you've already sent, so good jobs don't go quiet.",
		gets: ['Automatic check-ins after an estimate goes out', 'An easy way for customers to ask questions or say yes', 'Follow-ups that stop when the customer answers'],
		benefits: ['Every quote gets a follow-up, even in your busiest week', 'You learn which jobs are still open and which to let go', 'You stay helpful without having to remember who to call'],
		page: null,
	},
	{
		id: 'win-back',
		status: 'available',
		icon: 'user-check',
		title: 'Past-Customer Win-Back',
		summary: 'Thoughtful reminders that bring past customers back.',
		gets: ['Seasonal service reminders', '"It\'s been a while" check-ins', 'Simple rebooking offers you approve', 'Messages sent only to people who agreed to receive them'],
		benefits: ['You reach people who already know and trust your work', 'Slow weeks have a plan', 'Customers get a useful reminder, not a flood of promotions'],
		page: null,
	},
	{
		id: 'invoice-reminders',
		status: 'available',
		icon: 'receipt',
		title: 'Invoice Reminders',
		summary: "Polite payment reminders that go out on time, so you don't have to chase.",
		gets: ['Reminders before and after the due date', 'A direct link to pay', 'Reminders that stop when the invoice is paid', 'A pause button for customers who need a personal call'],
		benefits: ['Fewer awkward payment conversations', 'Customers have an easy way to pay on the spot', "You can see what's still outstanding"],
		page: null,
	},
	{
		id: 'hiring-helper',
		status: 'available',
		icon: 'users',
		title: 'Hiring Helper',
		summary: 'Respond to applicants quickly and keep interviews organized.',
		gets: ['A clear job page with a short application', 'Automatic replies to applicants', 'Job-related screening questions', 'Online interview booking and reminders'],
		benefits: ['Good applicants hear back right away', 'Less back-and-forth to schedule interviews', 'You make every hiring decision'],
		page: null,
	},
	{
		id: 'ai-receptionist',
		status: 'available',
		icon: 'phone',
		title: 'AI Receptionist and Website Chat',
		summary: 'Answers common questions, takes messages and helps book appointments when you can\'t pick up.',
		gets: ['A script built from your services, hours and policies', 'Answers to the questions you choose', 'Appointment booking, where your calendar supports it', 'A clear handoff to a person whenever a caller asks', 'Test calls with you before it goes live'],
		benefits: ['After-hours callers get help instead of a voicemail', 'You start the day with organized messages', 'You decide what it can and can\'t say'],
		note: 'Callers are told they\'re speaking with an automated assistant. Phone and usage charges are explained before you commit.',
		page: null,
	},
	{
		id: 'bi-integration',
		status: 'available',
		icon: 'chart',
		title: 'Dashboards and Integrations',
		summary: 'Connect the tools you already use and see the numbers that matter in one place.',
		gets: ['A review of the tools and reports you have now', 'Connections between systems, where they support it', 'A simple dashboard for the numbers you choose', 'Custom automation, scoped and quoted first'],
		benefits: ['Less copying from one system to another', 'You can answer "how are we doing?" without a spreadsheet hunt', 'You know the scope and cost before work starts'],
		page: null,
	},
]

// `id` is the anchor on /business/. `problems` are the "Sound familiar?" links that point to the category.
// `page` describes the category's services in full; a category without one asks for a consultation instead.
export const serviceGroups = [
	{
		id: 'automation',
		icon: 'sparkles',
		title: 'AI and Business Automation',
		outcome: 'Capture more of the calls and inquiries you already get.',
		intro: 'An AI receptionist, missed-call text-back, online booking and reminders, set up around how you work.',
		problems: ["I miss calls when I'm on a job.", "I'm always chasing payments."],
		services: ['ai-receptionist', 'ai-automation', 'invoice-reminders', 'hiring-helper'],
		page: '/business/automation/',
	},
	{
		id: 'follow-up',
		icon: 'user-check',
		title: 'Lead Follow-Up and Win-Back',
		outcome: 'Turn old quotes and past customers into new conversations.',
		intro: 'Friendly, permission-based check-ins that go out on time and stop when someone answers.',
		problems: ['I send quotes and never hear back.', 'Old customers never come back.'],
		services: ['estimate-follow-up', 'win-back'],
		page: '/business/automation/',
	},
	{
		id: 'content',
		icon: 'clapperboard',
		title: 'Social Media and Content',
		outcome: 'Stay visible without spending your evenings on it.',
		intro: 'Photography, short video, captions and scheduling. Nothing is posted until you approve it.',
		problems: ["I don't have time to post."],
		services: ['social-media'],
		page: '/business/marketing/',
	},
	{
		id: 'web',
		icon: 'monitor',
		title: 'Websites and Management',
		outcome: 'Give customers a clear reason to call.',
		intro: 'A mobile-friendly website with hosting and standard maintenance included, so it stays current.',
		problems: ["Our website looks dated, or we don't have one."],
		services: ['websites', 'website-management'],
		page: '/business/websites/',
	},
	{
		id: 'visibility',
		icon: 'map-pin',
		title: 'Local SEO and Reviews',
		outcome: 'Be easier to find, and easier to trust.',
		intro: 'Your Google Business Profile, local listings and review requests, looked after consistently.',
		problems: ["People can't find us on Google."],
		services: ['local-seo'],
		page: '/business/marketing/',
	},
	{
		id: 'payments',
		icon: 'credit-card',
		title: 'Merchant Services',
		outcome: 'Understand what you pay to take cards.',
		intro: 'A free look at your processing costs in plain English, and options to compare before you change anything.',
		problems: ["I can't tell what card fees are costing me."],
		services: ['merchant-services'],
		page: null,
	},
	{
		id: 'insight',
		icon: 'chart',
		title: 'Dashboards and Integrations',
		outcome: 'Get your tools working together.',
		intro: 'Connected systems, simple reporting and custom automation, scoped before any work begins.',
		problems: ['My systems don\'t talk to each other.'],
		services: ['bi-integration'],
		page: '/business/automation/',
	},
]

/** Groups with their visible services filled in. A group with nothing visible is left out. */
export const groupServices = (list, groups = serviceGroups) => groups
	.map((g) => ({ ...g, services: g.services.map((id) => list.find((s) => s.id === id && s.status !== 'hidden')).filter(Boolean) }))
	.filter((g) => g.services.length)

/** Where a service is described: its card on a service page, or its category on /business/. */
export const serviceUrl = (id) => {
	const g = serviceGroups.find((x) => x.services.includes(id))
	return g?.page ? `${g.page}#${id}` : `/business/#${g?.id}`
}
