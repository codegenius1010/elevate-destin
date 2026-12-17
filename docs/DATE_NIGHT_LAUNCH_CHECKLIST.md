# Date Nights: Launch Checklist

Public booking requires **every** gate in `ops/launch-readiness.json` to be confirmed with a name and date:

```json
"liabilityInsurancePayingGuests": { "confirmed": true, "by": "Owner name", "date": "2027-01-05", "notes": "Policy #… covers paying guests" }
```

If `bookingMode` or any package is set to `live` while a gate is open, `npm run build` fails, and the error lists the open gates.

## Gates (14, all open as of Dec 17 2026)

### Regulatory and legal
- [ ] `floridaDohSpaRequirements`: confirm whether Florida DOH public bathing or spa rules apply to a paid private hot tub and cold plunge, and comply
- [ ] `cityOfDestinZoningHomeBusiness`: City of Destin zoning and home-business rules for paid on-site guests
- [ ] `hoaNeighborhoodRestrictions`: HOA, deed, or lease restrictions
- [ ] `liabilityInsurancePayingGuests`: a policy that explicitly covers paying guests (a homeowner's policy usually doesn't)
- [ ] `alcoholFoodOccupancyReview`: BYOB, charcuterie (food handling), and occupancy considerations
- [ ] `bookingTermsAndWaiversApproved`: terms, waiver, photo consent, cancellation, and damage authorization reviewed by counsel
- [ ] `giftCardTermsReviewed`: Florida gift-card rules (expiry and fees) and terms

### Property and safety
- [ ] `spaMaintenanceSanitationSafety`: sanitation log, chemical storage, and safety signage
- [ ] `coldPlungeInstalledTested`: installed and tested (then set the amenity to `approved: true`)
- [ ] `projectorAndLedCandleSetup`: Firepit Cinema and LED candle fireplace installed
- [ ] `guestAccessPrivacyEmergencyProcedures`: rotating access, emergency sheet, on-call response

### Partners and systems
- [ ] `restaurantDeliveryArrangements`: any dining partner confirmed in writing (never imply a partnership without permission)
- [ ] `paymentProcessingConfiguredTested`: processor live and webhooks verified end to end; refunds, credits, and damage authorizations tested
- [ ] `boudoirNightDurationAndAddOnTiming`: Boudoir length decided; Keepsake and Extra Hour timing resolved

## Build and integration work (not started; needs platform decisions)

- [ ] Choose a backend (see the Experience Plan) and implement a database store with an atomic no-overlap guarantee
- [ ] Availability API (dates and times only, never reservation details) and the booking UI on `/date-nights/book/`
- [ ] Processor checkout, signed webhook endpoint, idempotency, and refunds and credits
- [ ] E-signature waivers for both guests, and an ID check step
- [ ] Encrypted storage and timed release of arrival instructions
- [ ] Owner admin (2FA, roles): calendar, reservations, damage authorizations, turnover checklist, reporting
- [ ] Server-side analytics for `date_night_booking_complete` and purchase events, and the GHL webhook (non-sensitive fields only)
- [ ] Load and race tests: two couples booking the same slot at the same moment

## Content readiness

- [ ] Approved property photography (see `DATE_NIGHT_MEDIA_GUIDE.md`)
- [ ] Second Skin Boudoir URL and approved wording
- [ ] Final terms published, replacing the "draft" wording
- [ ] Decide on the "$250 photography value" line
- [ ] FAQ reviewed against the final terms

## Going live, step by step

1. Confirm all gates, then set the cold-plunge and LED candle fireplace amenities to `approved: true` (once true).
2. Set Boudoir Night's `durationMinutes`.
3. Set `bookingMode: 'waitlist'` (optional, to invite priority-list couples first), then `'live'`, and package `status: 'live'`.
4. Run `npm run check`, and run a full test booking with a real card in the processor's live mode, then refund it.
5. **Get explicit owner authorization before deploying.**

## Campaign dates

| Campaign | Action | Date |
| --- | --- | --- |
| Holiday gift cards | Enable only if gates `giftCardTermsReviewed` and payments are confirmed; ends Dec 24 2026 | Most likely missed this year; plan for 2027 |
| Valentine's 2027 | Set to `published`, release to the priority list | Jan 10 2027 |
| Founding Couples | Enable together with the Fire & Ice launch | At launch |
