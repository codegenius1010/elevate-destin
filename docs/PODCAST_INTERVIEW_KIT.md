# Beyond the Beach: interview kit

For running one interview from application to published pages. The recording is about 30 minutes in a 45-minute slot. Copy the checklist for each guest.

## Checklist

- [ ] Application read, and the story fits. Being a customer never affects this
- [ ] Time booked, video link sent, prep note sent
- [ ] Name, title, business name, pronunciation and links confirmed
- [ ] Permission form signed **before** recording
- [ ] Recorded, with a backup copy
- [ ] Edited and checked: facts, audio, captions, nothing out of context
- [ ] Guest checked the facts and approved the profile text and photos
- [ ] Episode and profile published, and links work
- [ ] Guest has the video, clips and links

What we promise each guest: the full edited interview, three short clips when the recording allows, a business profile, and links and files to share. If the recording won't support three good clips, agree on a replacement with the guest. Don't promise dates, reach or results.

## Prep note to send

> Hi [first name],
>
> Thanks for joining me on Beyond the Beach. We'll talk for about 30 minutes. Please set aside 45.
>
> **When:** [day, date, time, time zone]
> **Where:** [video link]
>
> No need to rehearse. I'd love to hear how you started, what makes your business different, a hard moment and what it taught you, and where you're headed.
>
> A few things help: a quiet room, light in front of you, headphones, a charged device, and a steady connection.
>
> Before we record, please read and sign the short permission form: [link]. If there's anything you'd rather not discuss, just tell me.
>
> Need another time? Reply here and we'll move it.
>
> [your name]

## Conversation outline

| Minutes | Topic | Questions |
| --- | --- | --- |
| 0–5 | Where you come from | What brought you to the Emerald Coast? What did you do before this? |
| 5–10 | The start | What was the moment you decided to do it? Who was your first customer? |
| 10–15 | What's different | What do people get wrong about your work? What do you do that others skip? |
| 15–20 | The hard part | When did you nearly quit? What would you do differently? |
| 20–25 | What's next | What are you building toward? What does this area need more of? |
| 25–30 | Advice | What would you tell someone starting out? Where can people find you? |

Good follow-ups: "What happened next?", "Can you give me an example?", "How did that feel?"

For clips, ask the guest to put the question into the answer. A strong clip is one complete thought of 20 to 60 seconds.

After recording, you can ask: "Who are two other owners with a story worth hearing?" Suggest that the guest introduces you or shares the application link. Don't collect other people's contact details. Never pitch services in the interview.

## Permission form (draft)

**Have an attorney review this before you use it.**

> I agree to be recorded for Beyond the Beach, an Elevate Destin podcast.
>
> - Elevate Destin may record, edit, publish and share the interview, including short clips, my name, image, voice and business name, on its website, podcast and social media, and to promote the show.
> - I may ask for factual corrections before publication. Editing won't change the meaning of what I said.
> - Photos, logos and other files I send are mine to share, and may be used with the episode and my business profile.
> - Taking part is free. I'm not paid, and I don't have to buy anything.
> - I can ask for my episode or profile to be taken down from the channels Elevate Destin controls. Copies others have already shared may remain.
>
> ☐ Record and publish the interview ☐ Make short clips ☐ Publish my business profile ☐ Use the photos and logo I send
>
> Name, business, signature, date

Keep signed forms in private storage, never in this repository.

## Publishing

1. **Profile:** add it to `src/content/businesses.js`. It needs a real story of at least 400 characters, a category, the city, approved photos with alt text, the guest's own links, and `lastVerified`.
2. **Episode:** add it to `episodes` in `src/content/podcast.js`, following the format documented there. Link the two with `business.profile`.
3. Run `npm run check`, then review the preview with the guest's approved text beside you.
4. When the first episode is ready, change `podcastSettings.status` in `src/content/site.js` from `coming-soon` to `live`.

Publish only contact details the guest approved for the public page. The directory becomes visible to search engines with its first published profile.
