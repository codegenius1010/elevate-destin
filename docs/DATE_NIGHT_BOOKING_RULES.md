# Date Nights: Booking Rules

The rules are implemented in `server/date-nights/` and covered by `tests/booking.test.mjs`. The schedule template lives in `src/content/date-nights.js → availabilityTemplate`.

## Resource and time

- **One resource.** The property hosts one couple at a time. Every reservation and every unexpired hold blocks its time **plus a 45-minute reset** on both sides.
- **Time zone:** `America/Chicago`. Local times convert to UTC with DST-correct math (`zonedToUtc`). Tests cover both March and November transitions.
- **No overnight stays.** Each reservation must end the same local day, by **11:00 PM** (`latestEnd`).
- **Outdoor quiet time: 10:00 PM.** A package that uses outdoor amenities (hot tub, cold plunge, firepit) must finish its base time by 10:00 PM. Extensions are planned as indoor time.

## Default weekly template

| Day | 3:00 PM | 5:15 PM | 7:30 PM (final) |
| --- | --- | --- | --- |
| Friday | Fire & Ice | Fire & Ice | Signature Evening or Boudoir Night |
| Saturday | Fire & Ice | Fire & Ice | Signature Evening or Boudoir Night |
| Thursday (off) | | Fire & Ice | Signature Evening or Boudoir Night |

Here is how a full Friday works out: 3:00–4:30, reset to 5:15; 5:15–6:45, reset to 7:30; then 7:30–10:00 Signature. Each date can be overridden with `calendar` entries that close or open a day or a slot.

- Signature Evening and Boudoir Night: **final slot only** (`slotRule: 'final'`).
- Boudoir Night: **one per day** (`maxPerDay: 1`).
- Boudoir Night: **cannot be scheduled** while `durationMinutes` is `null`. The engine rejects it with `duration_unresolved`.

## Add-ons

| Add-on | Price | Time | For | Requires |
| --- | --- | --- | --- | --- |
| Boudoir Mini Session | $299 | +30 min | Signature only | Photographer availability |
| Keepsake Photography | $149 | +15 min | Fire & Ice only | Photographer availability |
| Extra Hour | $150 | +60 min | Any | Schedule room |
| Firepit Cinema | $100 | none | Per eligibility | Projector setup |
| LED Candle Fireplace | $75 | none | Per eligibility | Installed |
| Charcuterie and Strawberries | $95 | none | Fire & Ice only (included in Signature and Boudoir) | none |
| Additional Photos | $25 each | after the session | Photo packages | none |
| Full Gallery | $149 | after the session | Photo packages | none |

An extension may not run into the reset before the next template slot, unless `allowExtensionIntoOpenSlot` is enabled **and** that slot is unbooked (it then gets blocked). With today's template, **Keepsake and Extra Hour can't be added to any daytime Fire & Ice**. That decision belongs to the owner (see the Experience Plan).

## Holds and payment

1. The guest picks a slot, which calls `createHold`. That creates a **10-minute hold**, re-checked for conflicts inside an atomic transaction. Two simultaneous requests can't both win.
2. The guest pays through the processor's hosted checkout. **Raw card data never touches this system.**
3. The processor's webhook goes to `verifyWebhookSignature`, which uses HMAC-SHA256 with a constant-time compare. Then `applyPaymentEvent` runs. **Only a verified payment event confirms a reservation.** A redirect or a browser "success" never does. Events are idempotent, and a late payment on an expired hold whose slot was taken is flagged for a refund, not double-booked.
4. Then: confirmation email, waivers for both guests (21+), and a $250 damage authorization. **Arrival instructions are released only after confirmation and completed waivers.**

## Statuses

```
hold → confirmed | expired | canceled
confirmed → completed | canceled | rescheduled | credit_issued | refunded
rescheduled → completed | canceled | credit_issued | refunded
canceled → refunded | credit_issued
completed → refunded (explicit goodwill only)
```

Any other transition is rejected. Every change is written to an audit log with the actor and the time.

## Cancellation and rescheduling (draft terms; need legal review)

- Cancel **48 hours or more before start**: full refund (`cancellationOutcome` returns `refund`). The guest may choose a credit instead.
- Cancel **less than 48 hours before start**: a credit for the amount paid (`credit`). No cash refund, unless the owner records a goodwill refund explicitly.
- Rescheduling re-runs every rule above against the new slot.

## Damage authorization ($250)

The states are `not_started → authorized | failed`, and `authorized → released | captured | expired`. A capture requires an admin, a written reason, and an amount at or below the hold. **It is never converted into a fee automatically.** By default it is released after the post-stay inspection.

## Gift cards

- Codes are random, include a check character, and are **stored only as hashes**.
- Redemption is atomic, the balance can't go below zero, and there is a lockout after repeated bad codes.
- Sales stay disabled until the gift-card terms are approved (gate `giftCardTermsReviewed`).

## Guest rules shown at booking (draft)

Both guests 21+, ID checked at arrival · full payment at booking · BYOB, responsibly, with no glass in the spa · no additional guests, pets, or smoking · guests sign out of any TV or streaming apps they use (**the system never stores guest streaming passwords**) · quiet hours and neighbor courtesy.
