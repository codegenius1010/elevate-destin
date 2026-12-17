# Date Nights: Operations

This is a working draft for the owner. It is not legal advice. Have insurance, licensing, and terms reviewed by the appropriate professionals.

## Before each reservation (turnover, within the 45-minute reset)

- [ ] Hot tub: check sanitizer and pH and log the reading; skim; check the cover and temperature
- [ ] Cold plunge (once installed): check water quality and log it; set the temperature
- [ ] Spa shower and bathroom: clean and disinfect, and restock amenities
- [ ] Fresh linens: robes, towels, and bath mats. Used linens go to a sealed hamper.
- [ ] Massage chair wiped and disinfected
- [ ] Glassware: only shatter-resistant ware in the spa area
- [ ] Firepit safe and staged; extinguisher present and in date
- [ ] **TV and streaming apps: confirm the previous guests are signed out.** Sign out any account that isn't the property's. Never record guest credentials.
- [ ] Lighting scene and music set; thermostat set
- [ ] Remove any personal or household items from guest areas
- [ ] Walkthrough photos for the damage-authorization baseline (kept privately)

## Arrival and departure

- The arrival message with location and access steps is sent **only** from the booking system, **only** to confirmed reservations with completed waivers, and about 24 hours before arrival. It is never posted on the website, in social media, or in marketing emails.
- Use time-limited access codes that rotate per reservation where possible.
- ID check: both guests must be 21 or older and match the reservation names.
- Departure: guests leave by the reservation end. Post-stay inspection within 2 hours, then release the damage authorization or document a claim (with photos, a reason, and an amount at or below $250).

## Safety and emergencies

- A posted emergency sheet inside: the 911 address card (indoor only), the nearest hospital, the owner's on-call number, the location of the shutoff for the hot tub, and the first-aid kit.
- Hot tub and plunge advisories: health conditions, pregnancy, alcohol use, time limits. Include them in the waiver and post them.
- The owner or a designate must be on call and able to respond within a set number of minutes during every reservation.
- Quiet hours: outdoor use ends at 10:00 PM.

## Data handling and access

| Data | Where | Who can see it | Retention (suggested) |
| --- | --- | --- | --- |
| Guest names, contacts, reservation | Booking database | Owner, admin role | 3 years (tax and records) |
| Waivers and ID check notes | E-signature provider | Owner | Per counsel, typically 3–7 years |
| Payment details | Payment processor only | Processor dashboard | Per the processor; **never stored locally** |
| Arrival instructions and access codes | Booking database (encrypted field) | System, owner | Rotated per stay |
| Photography and relationship notes (occasions, boudoir interest) | Booking database | Owner only; **never synced to general marketing** | Delete 12 months after the stay unless the guest opts in |
| Priority list sign-ups | Form endpoint and CRM (`date-nights` segment) | Owner | Until unsubscribed |

**Roles (RBAC) for the future admin:**

- **Owner:** everything, including finances and damage captures.
- **Operator:** the day's schedule and turnover checklist. No finances, no guest history beyond the current reservation.
- **Photographer partner:** the session time and first names only, for sessions that include photography.

The admin must sit behind authentication with 2FA, and it is never linked from the public site.

## GoHighLevel (once connected)

- Pipeline: Priority list → Invited → Booked → Completed → Review requested.
- Tags: `date-nights`, the package, `founding`, `valentines-2027`, and `gift-card`.
- **Keep sensitive fields out of GHL** (boudoir interest, photo consent, notes). Send only the contact, the package, and the dates.
- Review requests go out after the stay, and are never a condition of any price.

## Financial tracking

The reporting helpers in `server/date-nights/reporting.js` cover occupancy, revenue by package and add-on, and contribution margin against `ops/financial-assumptions.json`. Fill in real cost inputs (utilities, linens and laundry, chemicals, consumables, photography split, processor fees, insurance allocation) to replace the estimates. These figures are **owner-only** and never appear on the public site.
