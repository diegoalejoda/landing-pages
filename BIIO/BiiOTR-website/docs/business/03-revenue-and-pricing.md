# Revenue and Pricing

## Current Revenue Streams

### 1. Hourly Cube Rental

This is the primary revenue stream.

Trainers, clubs, or third parties pay Biio to reserve a training cube for a specific time.

For the MVP in Colombia, the recommended company-side payment method is **Wompi with PSE as the primary option**, settled to Biio's company bank account.

Secondary company-side options may include Nequi, Bancolombia transfer button, and debit/credit card payments if enabled through Wompi.

### 2. Trainer Membership or Registration Fee

Trainers may pay a subscription, onboarding fee, or membership fee to access the platform.

This should be validated carefully because it adds friction before the trainer has proven they can earn money through the platform.

If the membership is active during MVP, it should use the same company-side payment flow as cube bookings: **Wompi/PSE to Biio's company account**.

## Trainer Activation and Membership Rule

A non-member trainer may book **one complimentary session per month** without a membership fee.

Complimentary means the trainer does not need an active membership for that monthly session. It does **not** mean the cube rental is free.

The trainer still pays the booked cube time, usually one hour.

The purpose of the complimentary monthly session is to:

- Reduce activation friction.
- Get the trainer registered.
- Capture contact information.
- Let the trainer experience the cube and remain engaged before committing to membership.

Booking beyond the non-member monthly limit requires:

- Trainer onboarding documentation/information.
- Biio review.
- Membership payment.

Current working rule:

- A non-member trainer can access one complimentary session per month.
- This should be described as a complimentary session, not as a free booking.
- The trainer still pays the booked time for the cube, usually one hour.
- Documentation becomes mandatory for booking beyond the initial registration/contact capture flow.
- Membership is required to book beyond the non-member limit of once per month.

## Cleaning Included in Membership

Cleaning is included in the membership price.

Operationally, trainers must still reset equipment after each class/session. Staff handles cleaning twice per day.

## Possible Future Revenue Streams

- Platform fee on student bookings.
- Premium trainer profile placement.
- Subscription tools for trainers.
- Class packages sold through the platform.
- Corporate wellness bookings.
- Club partnerships.
- Equipment rental add-ons.
- Branded events or workshops.
- Analytics or CRM tools for trainers.
- Future franchise fees or licensing fees, after expansion beyond one city.
- Future revenue share from partner-operated cubes, after expansion beyond one city.

## Pricing Variables

Cube rental pricing may vary by:

- Time of day
- Day of week
- Cube type
- Equipment level
- Location
- Booking duration
- Recurring booking commitment
- Demand level
- Trainer membership tier

Cube category is a core pricing variable. Different cube types may have different base prices depending on equipment, capacity, location, and suitability for specific training formats.

## Pricing Questions

- What is the minimum profitable hourly rental rate?
- What is the target utilization per cube per day?
- What are peak and off-peak hours?
- Should prices be fixed, manually managed, or dynamically calculated?
- Should recurring trainers receive discounts?
- Should trainers pay upfront, after booking, or through a wallet/credit system?
- Should cancellation fees apply?

## Payment Flow Decisions

### Company-Side Payments

Payments owed to Biio should be collected through an online payment gateway connected to Biio's company bank account.

For the Colombian MVP, the selected direction is:

- Primary method: Wompi with PSE.
- Secondary methods: Nequi, Bancolombia transfer button, and cards, if enabled and operationally useful.
- Payment recipient: Biio company bank account.
- Applies to: trainer membership, trainer registration fee, and cube booking payments.

## Accounting Tracking Scope

For MVP accounting, Biio should track:

- Trainer payments to Biio.
- Cube rental payments.
- Membership payments.
- Wompi/PSE transaction IDs.

### Student-to-Trainer Payments

Student class payments should not be collected by Biio in the MVP.

The student pays the trainer directly using the trainer's payment details. The platform only asks the student to upload proof of transfer. The trainer is notified only after receipt upload and then manually validates the student.

This keeps Biio's initial revenue model focused on space rental and avoids managing student-class money during MVP.

## Trainer Cancellation and Refund Rule

Current working rule for trainer-to-Biio cube bookings:

- If the trainer cancels at least 48 hours before the booked class/session, the trainer may receive a refund or rebook the session.
- Rebooking should be allowed for another slot with the same hourly price or a lower hourly price.
- If the trainer cancels 24 hours before the class/session, Biio refunds 50% to the trainer and keeps the other 50% as a cancellation penalty. The cancellation should create a penalty signal on the trainer profile.
- If the trainer cancels under 24 hours before the class/session, the booked hour is not reimbursed. The trainer may initiate a request for a discount on a future booking.

Open clarification:

- Future-booking discount requests are always manually reviewed by Biio during MVP.

## Student Payment Handling When Trainer Cancels

Because students pay trainers directly in the MVP, the trainer is responsible for student-facing resolution if the trainer cancels after students have paid.

The trainer must either:

- Refund students directly.
- Reschedule the class.

If the trainer reschedules, the trainer may initiate a request for a discount on a future Biio cube booking.

Future-booking discount requests are always manually reviewed by Biio during MVP.

## Student-Initiated Refund Requests

In the MVP, students pay trainers directly and receive trainer payment/contact information.

If a student wants to cancel or request a refund after paying, the student contacts the trainer directly. Biio does not act as payment intermediary for student-to-trainer refunds in the MVP.

Biio may still use complaints, repeated refund issues, or poor student experiences as trainer quality signals.

## Unit Economics Template

To assess profitability, track:

```text
Number of cubes:
Available bookable hours per cube per day:
Target utilization percentage:
Average hourly rental price:
Daily gross revenue:
Monthly gross revenue:

Monthly lease or space cost:
Equipment depreciation:
Maintenance:
Cleaning/reset:
Utilities:
Software:
Payment fees:
Support/admin labor:
Insurance:

Estimated monthly contribution:
```

## Expansion Economics

The MVP starts with one cube, but the target growth cadence is one new cube every three months.

Each new cube should be evaluated as its own unit economics case:

- Setup cost
- Equipment cost
- Monthly fixed cost
- Expected available hours
- Expected utilization
- Expected hourly price
- Maintenance and cleaning burden
- Payback period

The business should avoid expanding faster than proven utilization and operational quality can support.

Expansion trigger:

- A cube should reach 60% total weekly utilization or monthly break-even before Biio opens the next cube.

Initial expansion economics apply to Biio-owned cubes. Franchise economics should not be fleshed out yet; the concept should be revisited after Biio expands beyond one city.

## Equipment Economics

The cube model intentionally avoids heavy weight machines and large fixed stations.

This may reduce:

- Initial equipment cost.
- Maintenance complexity.
- Space requirements.
- Injury risk from high-load training.
- Layout rigidity.

The equipment strategy should support a flexible, high-utilization room that adapts to different trainer programs.

## Early Pricing Recommendation

During pilot, pricing should be simple enough to understand but structured enough to test demand:

- Peak price
- Off-peak price
- Premium cube price if cube types differ materially
- Optional recurring-booking discount

Avoid overcomplicated dynamic pricing until there is enough booking data.

## Cube Category Pricing

Each cube category should define:

- Base hourly price.
- Peak-hour price.
- Off-peak price.
- Included equipment.
- Maximum capacity.
- Intended training formats.

This allows Biio to grow beyond one generic cube model while keeping pricing understandable.

The default maximum capacity is six participants plus the trainer. All initial cube categories use this same capacity.
