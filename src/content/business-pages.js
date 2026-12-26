// Copy for the business pages. No prices, savings claims, guarantees, client names or results until approved.
export const businessFaqs = [
	{ question: 'Do I have to buy a package?', answer: 'No. You can start with one service and add more if it makes sense.' },
	{ question: 'Which service should I start with?', answer: "We'll help you decide in the free consultation. We usually look first for where leads or time are being lost." },
	{ question: 'Can you work with my current website and tools?', answer: "Often, yes. Tell us what you use now, and we'll let you know what can stay." },
	{ question: 'Are there fees from other companies?', answer: "Sometimes. Phone numbers, text messages, advertising and some software are billed by the companies that run them. We'll list anything like that before you commit." },
	{ question: 'Do you guarantee Google rankings or a set number of leads?', answer: "No. Nobody controls Google's results. We'll tell you what work we're doing and show you what changed." },
	{ question: 'Do I need to hire you to be on the podcast or in Local Spotlight?', answer: 'No. Those features are editorial and always free.' },
]

export const websitesPage = {
	steps: [
		['Tell us what you need', 'Send the short form. We follow up to confirm the plan, the scope and the terms in writing.'],
		['Share the basics', "Your services, hours, service area, logo and photos. If you're missing something, we'll work out what to do about it."],
		['Review your site', 'You see it privately first and ask for changes. It goes live only when you approve it.'],
		['We keep it running', 'Hosting, security and standard updates are looked after, so your site stays current.'],
	],
	faqs: [
		{ question: 'What counts as a standard update?', answer: "Small changes to what's already there, such as new hours, a phone number, a photo or a paragraph. New pages and custom features are quoted separately, and the exact limits are in your agreement." },
		{ question: 'Who owns my domain name?', answer: 'You should. If you already have one, it stays in your account. If you need one, we help you register it in your name.' },
		{ question: 'Can I start with one page and add more later?', answer: 'Yes. Many businesses need only one good page to begin with.' },
		{ question: 'What costs extra?', answer: "Domain registration, paid software, new custom features and online stores aren't part of the standard plans. We tell you about any extra cost before you agree to it." },
		{ question: 'What happens if I cancel?', answer: "The cancellation terms, and what you can take with you, are set out in writing before you sign up. If anything isn't clear, ask us first." },
		{ question: 'Do I need to buy anything else, or be on the podcast?', answer: 'No. A website is a complete service on its own, and the podcast is separate and free.' },
	],
}

export const auditPage = {
	reviewed: [
		['First impression', 'What a customer sees on a phone, and how quickly they can tell what you do and where you work.'],
		['Being found', 'How your business appears in local search, and whether your hours, phone and services match everywhere.'],
		['Getting in touch', 'How easy it is to call, book or ask a question, and what happens after hours.'],
		['Trust', 'Whether recent reviews, photos and posts show that you are active and good at what you do.'],
	],
	get: ['What we saw, with examples', 'What we could not tell from the outside', 'Two or three practical suggestions, in order', 'A clear next step, even if it does not involve us'],
	faqs: [
		{ question: 'Is it really free?', answer: "Yes. There's no charge and no obligation to buy anything afterward." },
		{ question: 'Is it automated?', answer: "No instant score here. A person looks at what's public about your business and writes down what they find." },
		{ question: 'Do you need my passwords?', answer: 'No. The audit uses only what any customer can see. Please never send a password through a form or email.' },
		{ question: 'Will you tell me how much money I am losing?', answer: "No. We can't know that from the outside, so we won't guess. We'll show you what we found and explain why it matters." },
		{ question: 'Will anyone else see it?', answer: "We share it only with you. It's never published or used on the podcast." },
	],
}

/** Service pages built from the same template (src/pages/BusinessService.jsx). `groups` are category ids. */
export const servicePages = {
	automation: {
		path: '/business/automation/',
		crumb: 'AI & automation',
		groups: ['automation', 'follow-up', 'insight'],
		eyebrow: 'AI & business automation',
		title: ['Answer sooner.', 'Follow up every time.'],
		intro: 'Practical automation for local service businesses: calls answered, quotes followed up, appointments booked and reminders sent, even when your hands are full.',
		seo: { title: 'AI Receptionist & Automation in Destin, FL | Elevate', description: 'AI receptionist, missed-call text-back, online booking and quote follow-up for Destin, 30A and Emerald Coast businesses. Free consultation.' },
		story: {
			title: ['One missed call,', 'handled.'],
			intro: 'An example of how the pieces can work together for a home service business. Yours is set up around how you work.',
			steps: [
				['2:10 pm: a call comes in', "You're on a roof. The call is answered by your AI receptionist, or the caller gets a text back."],
				['2:11 pm: the caller gets help', 'They hear your service area and hours, and ask for an estimate. If they want a person, they get a clear way to reach one.'],
				['2:15 pm: it is on the calendar', 'They pick a time that works. You both get a confirmation.'],
				['After the visit: the quote is followed up', 'A friendly check-in goes out if they have not answered, and stops when they do.'],
			],
		},
		control: {
			title: ['You stay', 'in charge.'],
			items: [
				['You approve the words', 'Scripts and messages are written in your voice, and nothing goes live until you say so.'],
				['People can reach a person', 'Every automated conversation has a way to get to you or your team.'],
				['Permission comes first', 'Marketing texts go only to people who agreed to them, and anyone can opt out.'],
				['Start small', 'Most businesses should fix one thing first. We help you pick it.'],
			],
		},
		faqs: [
			{ question: 'Will an AI receptionist sound like a robot?', answer: "The voice is natural, and it's open about being automated. You'll try it yourself and approve it before any customer hears it." },
			{ question: "What happens when it can't answer a question?", answer: "It takes a message or passes the call to the person you choose. It doesn't make up an answer to fill the gap: we set what it can talk about, and test it with you." },
			{ question: 'Can I keep my phone number?', answer: 'Usually, yes. Often calls are forwarded only when you are busy or closed. We check with your phone provider first.' },
			{ question: 'Can I text my whole customer list?', answer: "Only people who agreed to get texts from you. We'll help you see who that is and set up a proper way to ask everyone else." },
			{ question: 'How long does it take to set up?', answer: 'It depends on what you connect. Text messaging in particular needs an approval step with the phone carriers. You get a realistic timeline before you commit.' },
		],
		articles: ['ai-receptionist-for-small-business', 'missed-call-text-back'],
	},
	marketing: {
		path: '/business/marketing/',
		crumb: 'Marketing & local SEO',
		groups: ['visibility', 'content'],
		eyebrow: 'Marketing & local SEO',
		title: ['Get found.', 'Look the part.'],
		intro: 'Help customers in Destin, 30A and across the Emerald Coast find you, then give them good reasons to choose you.',
		seo: { title: 'Local SEO & Social Media Marketing in Destin | Elevate', description: 'Google Business Profile, local SEO, review requests and social media content for Destin, 30A and Emerald Coast businesses. Free consultation.' },
		story: {
			title: ['How a customer', 'chooses you.'],
			intro: 'Most local buying decisions follow the same few steps. We look for the one where you are losing people.',
			steps: [
				['They search', 'Your Google Business Profile needs the right category, service area, hours and photos to be worth a click.'],
				['They compare', 'Recent reviews, and thoughtful replies to them, say more than any slogan.'],
				['They check you out', 'A page with real, recent work shows that you are open, active and good at it.'],
				['They get in touch', 'Calling, booking or asking a question should take one tap.'],
			],
		},
		control: {
			title: ['Real work,', 'honestly shown.'],
			items: [
				['Your real business', 'We show your team, your work and your place in the community, not a feed of generic stock posts.'],
				['You approve every post', 'You see the plan and the posts first.'],
				['Honest reviews only', 'We ask every customer the same way. We never buy reviews, or invite only the happy ones.'],
				['Plain reporting', "You see what was done and what changed. We don't promise a ranking, because nobody can."],
			],
		},
		faqs: [
			{ question: 'How long does local SEO take?', answer: 'Fixing wrong hours or a missing category can help right away. Building visibility for competitive searches usually takes months of steady work.' },
			{ question: 'Do you need access to my Google account?', answer: 'You stay the owner and add us as a manager on your profile. You can remove us at any time, and we never need your password.' },
			{ question: 'Is advertising included?', answer: "No. What you spend on ads is paid to the ad platform and is always separate. Plenty of businesses don't need ads to begin with." },
			{ question: 'Who owns the photos and videos?', answer: 'That is agreed in writing before a shoot, including where you can use them.' },
			{ question: 'Can you just fix my Google Business Profile?', answer: "Yes. It's often the best place to start." },
		],
		articles: ['how-to-optimize-google-business-profile', 'local-seo-for-small-business', 'how-to-get-more-google-reviews'],
	},
}
