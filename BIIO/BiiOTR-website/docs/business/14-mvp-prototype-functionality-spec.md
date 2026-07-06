# MVP Prototype Functionality Spec

## Purpose

This spec defines the first functional prototype for Biio's MVP: a Spanish-only responsive web app for Cúcuta, Colombia, that validates whether trainers will rent equipped training cubes, publish classes, and manage student reservations while Biio operates the physical space with lightweight administrative control.

The prototype should prove the core business loop:

```text
Trainer registers -> Biio approves trainer -> trainer books cube -> trainer pays Biio -> trainer publishes class -> student reserves and pays trainer directly -> trainer validates proof -> class happens -> Biio tracks utilization, quality, and operational issues
```

## Source Documents

This spec is based on the current business documentation:

- `docs/business/00-source-brief.md`
- `docs/business/01-business-model.md`
- `docs/business/02-stakeholders-and-personas.md`
- `docs/business/03-revenue-and-pricing.md`
- `docs/business/04-operating-model.md`
- `docs/business/05-product-scope-and-mvp.md`
- `docs/business/06-user-workflows.md`
- `docs/business/07-risks-and-assumptions.md`
- `docs/business/08-open-questions.md`
- `docs/business/09-validation-plan.md`
- `docs/business/10-software-implementation-context.md`
- `docs/business/11-decision-log.md`
- `docs/business/13-trainer-conduct-and-reviews.md`

## Product Principles

The prototype should validate Biio as a trainer-first rental infrastructure business, not as a full class marketplace.

Biio's primary paying customer is the trainer. Student-facing functionality exists because trainers need a credible storefront and reservation flow to monetize their cube bookings.

The prototype should optimize for operational learning over polish:

- Prevent double booking.
- Track trainer payments to Biio.
- Track direct student payment proof without Biio collecting student money.
- Give Biio enough administrative control to run one cube and prepare for multiple cubes.
- Make physical operating rules visible in the product flow.
- Avoid native mobile apps, franchise workflows, complex dynamic pricing, and automated student payment splitting.

## Launch Context

| Area | Prototype decision |
| --- | --- |
| Market | Cúcuta, Colombia |
| Language | Spanish only |
| Platform | Responsive web app |
| Initial supply | One Biio-owned cube |
| Expansion assumption | Data model supports multiple cubes, neighborhoods, and locations |
| Initial trainer segment | Independent personal trainers and functional training coaches |
| Initial cube categories | Functional, Recovery/Mobility, Strength-Light |
| Default capacity | 6 students plus trainer |
| Class duration | Recommended 45 minutes, capped at 60 minutes |
| Booking duration | Minimum 1 hour |
| Buffer | No fixed buffer; reset time is handled inside the 1-hour booking |

## Roles

### Student

Students discover classes, view trainer/class details, pay trainers directly, upload payment proof, wait for trainer validation, attend classes, and submit moderated reviews after attendance.

### Trainer

Trainers register, submit onboarding details and files, pay Biio for cube bookings, create classes linked to paid bookings, receive direct student payment proof, accept or reject students, access the cube through smart-lock instructions, reset the cube after use, and manage their public profile after approval.

### Biio Admin/Operator

Admins operate the business: approve trainers, manage cubes and availability, inspect bookings and payment logs, configure pricing and access information, moderate reviews, handle support and disputes, track conduct, and record operational incidents.

The prototype does not need a large admin-dashboard-first product, but it must include enough admin functionality for Biio to run real sessions.

## MVP Prototype Scope

### Must Have

The prototype must support:

- Role-based accounts for students, trainers, and Biio admins.
- Spanish-only UI content.
- Trainer onboarding with required submission and file upload capability.
- Admin trainer review, approval, rejection, correction request, suspension, restriction, and ban states.
- Company-assisted trainer profile creation by Biio.
- Trainer profile editing after approval.
- Cube and cube category records.
- Cube availability and pricing management.
- Trainer cube booking with capacity, duration, terms acceptance, and payment status.
- Trainer-to-Biio payment tracking with Wompi/PSE transaction references or simulated prototype payment statuses.
- Monthly non-member complimentary-session usage tracking.
- Class creation linked to paid cube booking.
- Student class browsing and reservation.
- Direct student-to-trainer payment details.
- Student payment-proof upload.
- Trainer validation of payment proof.
- Reservation states and capacity holds.
- In-app notifications.
- Smart-lock access instruction release state for trainers only.
- Cancellation policy tracking.
- Recurring slot request and admin decision flow.
- Post-session reset checklist display.
- Reviews with admin moderation before public display.
- Trainer conduct statuses, notes, and quality-review triggers.
- Admin inspection of bookings, classes, rosters, utilization, payment logs, and incidents.
- WhatsApp support and emergency contact display.

### Should Have

The prototype should support:

- Neighborhood and location filters for cubes and classes.
- Equipment and amenity visibility on cube records.
- Additional equipment request flow.
- Equipment damage report flow.
- Messy-cube strike tracking.
- Basic reporting for utilization, revenue, active trainers, booking counts, class occupancy, and manual interventions.
- Admin overrides for bookings, classes, payments, and user statuses.

### Not In Prototype

The prototype should not include:

- Native iOS or Android apps.
- Automated student payment collection by Biio.
- Marketplace payment splitting.
- Automated student refunds.
- Full franchise or partner-operator portal.
- Complex dynamic pricing.
- Advanced CRM for trainers.
- Performance tracking.
- Community feeds.
- Loyalty programs.
- Wearable integrations.
- AI recommendations.
- Automated WhatsApp, SMS, email, or push notifications.
- Automatic credential validation against institutions.

## Core Functional Areas

### 1. Authentication and Role Access

Users can create accounts and sign in. Each account has one or more roles:

- Student.
- Trainer.
- Admin/operator.

Role access rules:

- Students can browse classes and reserve spots after registration.
- Trainers can start onboarding after registration.
- Trainers cannot book beyond the monthly non-member complimentary allowance until Biio approves their onboarding and membership status.
- Admins can inspect and manage all operational records.

Prototype assumption:

- Student registration is required before reserving a class. Public class browsing before sign-in is allowed for the prototype, but reservation always requires an account.

### 2. Trainer Onboarding and Approval

Trainer onboarding captures enough information for Biio to vet the trainer and build the first public profile.

Trainer fields:

- Full name.
- Phone and WhatsApp number.
- Email.
- Profile photo.
- Short bio.
- Training experience.
- Training styles.
- Social media links.
- Sample class or training program.
- References.
- Bank/payment details for student payments.
- Emergency contact.
- Uploaded supporting documents.

Onboarding rules:

- A trainer must submit onboarding information and at least one supporting file before Biio can approve the trainer for ongoing booking access.
- Formal certification and institutional records are optional document types.
- More complete submissions should be encouraged but not all suggested items are individually mandatory.
- Admin can approve, reject, or request corrections.
- Admin can create or edit the trainer's first public profile before publication.
- Approved trainers can edit their public profile.

Trainer approval states:

- Draft.
- Submitted.
- Corrections requested.
- Approved.
- Rejected.
- Suspended.
- Banned.

### 3. Membership and Complimentary Session Eligibility

The prototype must track whether a trainer is a member and whether they have used the current month's complimentary non-member session.

Rules:

- Non-member trainers may book one complimentary session per month.
- Complimentary means the membership requirement is waived for that monthly session.
- Complimentary does not mean the cube rental is free.
- The trainer still pays the cube rental time.
- Booking beyond the non-member monthly allowance requires onboarding submission, Biio approval, and membership payment if membership is active.

Required tracking:

- Membership status.
- Membership payment status.
- Monthly complimentary-session used flag.
- Booking eligibility reason.
- Membership-waived flag per booking.

### 4. Cube and Category Management

Admins can create and manage cube categories and cube records.

Cube category fields:

- Name.
- Description.
- Default equipment.
- Default amenities.
- Default capacity.
- Base price.
- Peak/off-peak price rules.
- Suitable training formats.

Initial categories:

- Functional.
- Recovery/Mobility.
- Strength-Light.

Cube fields:

- Name.
- Category.
- Address.
- Neighborhood.
- Location notes.
- Access instructions.
- Smart-lock instructions or code configuration.
- Equipment.
- Amenities.
- Capacity.
- Pricing.
- Availability.
- Operational status.
- Owner/operator type.

Cube statuses:

- Internal.
- Upcoming.
- Active.
- Paused.
- Retired.

Rules:

- Initial cubes are Biio-owned.
- The prototype must support multiple cubes and neighborhoods even though launch starts with one cube.
- Franchise and partner workflows are out of scope.
- Trainers should see category, equipment, amenities, neighborhood, capacity, and price before booking.

### 5. Cube Availability and Pricing

Admins configure bookable time slots and prices.

Trainer booking must show:

- Cube.
- Date.
- Start time.
- Duration.
- Hourly price.
- Total price.
- Peak/off-peak label if configured.
- Membership requirement status.
- Complimentary-session eligibility if applicable.

Rules:

- Minimum booking duration is 1 hour.
- The system must prevent overlapping confirmed bookings for the same cube.
- The prototype may use fixed admin-managed prices.
- Complex dynamic pricing is out of scope.

### 6. Trainer-to-Biio Payment Flow

Payments owed to Biio include cube rental payments and membership or registration payments.

MVP direction:

- Wompi with PSE is the primary method.
- Nequi, Bancolombia transfer button, and cards may be secondary Wompi-supported methods.
- Payment recipient is Biio's company bank account.

Prototype requirement:

- Store payment records for trainer-to-Biio payments.
- Store payment type: cube rental, membership, registration.
- Store amount, currency, status, transaction reference, timestamps, and related trainer/booking.
- A booking can only become confirmed once the trainer-to-Biio cube payment is paid or manually marked as paid by an admin for prototype operations.

Payment statuses:

- Pending.
- Processing.
- Paid.
- Failed.
- Expired.
- Refunded.
- Partially refunded.
- Manually adjusted.

### 7. Cube Booking

Trainer booking flow:

1. Trainer selects cube, date, time, and duration.
2. System checks trainer eligibility.
3. System checks cube availability.
4. System calculates price.
5. Trainer accepts current Biio booking terms.
6. Trainer pays Biio or enters payment-pending state.
7. Booking becomes confirmed after payment is paid or admin confirms payment.
8. Trainer can create a class linked to the confirmed booking.

Booking fields:

- Trainer.
- Cube.
- Date and start/end time.
- Duration.
- Price.
- Payment status.
- Booking status.
- Complimentary-session flag.
- Membership-waived flag.
- Terms version.
- Terms acceptance timestamp.
- Recurring slot request flag.
- Access instruction release status.
- Cancellation status.

Booking statuses:

- Draft.
- Payment pending.
- Confirmed.
- Cancelled by trainer.
- Cancelled by Biio.
- Completed.
- No-show.

### 8. Recurring Slot Requests

Recurring slots are requested, not automatically granted.

Trainer can request:

- Cube.
- Day/time pattern.
- Start date.
- End date or number of occurrences.
- Reason or notes.

Admin can:

- Approve.
- Reject.
- Request changes.

Recurring request statuses:

- Pending review.
- Approved.
- Rejected.
- Changes requested.
- Cancelled.

Approved recurring requests should create bookings only according to the admin decision and payment requirements.

### 9. Class Creation and Publication

Trainers create classes only after a cube booking is confirmed.

Class fields:

- Linked cube booking.
- Trainer.
- Title.
- Description.
- Training style.
- Duration.
- Student price.
- Capacity.
- Published status.
- Enrollment status.
- Student instructions.

Rules:

- Class capacity cannot exceed cube or category maximum.
- Trainer may set a lower capacity.
- Default maximum is 6 students plus trainer.
- Class duration is capped at 60 minutes.
- UI should recommend 45 minutes.
- If a trainer needs more than 45 minutes, the product should advise requesting a 2-hour booking for one session.
- Enrollment closes automatically when accepted students reach class capacity.
- Trainer can manually close enrollment earlier.

Class statuses:

- Draft.
- Published.
- Enrollment closed.
- Cancelled.
- Completed.

### 10. Student Discovery and Reservation

Students can browse published classes.

Class listing should show:

- Class title.
- Trainer name and profile.
- Training style.
- Date and time.
- Duration.
- Neighborhood/location.
- Available spots.
- Price.
- Relevant equipment expectations if provided.

Student reservation flow:

1. Student selects class.
2. Student views trainer payment details.
3. Student pays trainer directly outside Biio.
4. Student uploads proof of payment.
5. Upload creates a reservation and capacity hold.
6. Trainer receives in-app notification.
7. Trainer accepts, rejects, or requests correction.
8. Student receives in-app status update.

Reservation statuses:

- Proof pending.
- Proof uploaded.
- Pending trainer review.
- Correction requested.
- Accepted.
- Rejected.
- Cancelled.
- Attended.
- No-show.

Capacity rule:

- Any supported payment-proof upload reserves one spot against the trainer-defined class capacity until the trainer resolves it.
- Incorrect payment proof is handled directly by the trainer during MVP.

### 11. Student-to-Trainer Payment Proof

Biio does not collect student class payments during MVP.

The system displays trainer payment information and requires the student to upload proof of transfer.

Proof record fields:

- Student.
- Class.
- Trainer.
- Uploaded file.
- Upload timestamp.
- Validation status.
- Trainer action.
- Trainer action timestamp.
- Admin visibility flag.

Supported trainer actions:

- Accept student.
- Reject student.
- Request correction.

Rules:

- Trainer is notified only after proof upload.
- Biio admins can inspect proof logs but do not normally validate student payments.
- Student refunds are handled directly between student and trainer.
- Biio may intervene only when the issue becomes a conduct, safety, repeated-quality, or platform trust issue.

### 12. In-App Notifications

The prototype uses in-app notifications only.

Notification events:

- Trainer onboarding submitted.
- Admin requests trainer corrections.
- Trainer approved or rejected.
- Cube booking payment status changes.
- Booking confirmed.
- Access instructions become available.
- Student uploads payment proof.
- Trainer accepts, rejects, or requests correction.
- Class is cancelled.
- Recurring slot request decision.
- Review submitted for moderation.
- Conduct or admin status changes when user-facing notification is appropriate.

Out of scope:

- Automated WhatsApp notifications.
- Email notifications.
- SMS notifications.
- Mobile push notifications.

### 13. Smart-Lock Access Instructions

Access is trainer-led.

Rules:

- Only the trainer receives the smart-lock code or access instructions.
- Students do not receive smart-lock codes.
- Code is released one hour before class starts for confirmed bookings.
- Code is unique to the trainer.
- Code becomes valid 5 minutes before booking start time.
- Code remains valid during the booking window.
- Code stops working when the next class/session starts.
- If no next class/session follows immediately, code stops working on the next hour.

Prototype implementation note:

- The prototype may model access code release and validity as stored states/instructions instead of integrating directly with smart-lock hardware.

Open pre-launch detail:

- Define exact "next hour" rounding if future bookings do not align to hourly boundaries.

### 14. Support and Emergency Contact

The app should expose WhatsApp support and emergency contact information in relevant contexts:

- Booking detail.
- Access instruction screen.
- Class detail.
- Reservation status.
- Help/support area.

Rules:

- WhatsApp support hours are 7:00 AM to 10:00 PM.
- During MVP, Biio employees/founders monitor WhatsApp.
- Emergency WhatsApp contact is available in the app.
- WhatsApp is a contact/support path, not an automated notification channel.

### 15. Cancellations and Refund Tracking

Trainer cube-booking cancellation rules:

- 48 hours or more before session: refund or rebooking option.
- Rebooking must be for a slot with the same hourly price or a lower hourly price.
- 24 hours before session: 50% refund to trainer, 50% retained by Biio as penalty, and trainer profile penalty signal.
- Under 24 hours: no reimbursement for the booked hour; trainer may request a future-booking discount.
- Future-booking discount requests are always manually reviewed by Biio during MVP.

If trainer cancels after students paid directly:

- Trainer must refund students directly or reschedule the class.
- If rescheduling, trainer may request a future Biio booking discount.

Required tracking:

- Cancellation request timestamp.
- Time before class/session.
- Policy outcome.
- Refund/rebooking eligibility.
- Rebooking reference.
- Penalty signal.
- Future-discount request.
- Student resolution choice: direct refund or reschedule.
- Admin notes.

Student refund rule:

- Student-initiated refund requests are handled directly with the trainer.
- Biio does not act as the normal payment intermediary.

### 16. Post-Session Reset and Cleaning

Trainer responsibilities:

- Reset equipment after each class/session.
- Follow post-session checklist/instructions.

Biio responsibilities:

- Staff cleaning twice per day.
- Admin can record messy-cube incidents.
- Cleaning is included in membership.

Rules:

- Three messy-cube strikes revoke trainer membership.
- Messy-cube incidents may trigger conduct notes or booking restrictions.

Prototype requirement:

- Display post-session reset checklist to trainer.
- Let admin record messy-cube strike linked to trainer, cube, and booking.

Open pre-launch detail:

- Final checklist items need to be defined by operations.

### 17. Equipment Requests and Damage Reports

Additional equipment request fields:

- Trainer.
- Requested equipment.
- Reason or intended use.
- Related cube, category, or booking.
- Admin status.
- Admin notes.

Request statuses:

- Pending.
- Approved.
- Rejected.
- Unavailable.

Equipment damage report fields:

- Report source.
- Cube.
- Booking.
- Trainer.
- Description.
- Photos/files.
- Inspection status.
- Responsibility decision.
- Trainer charge status.
- Conduct-review trigger.

Rules:

- Trainers may only use Biio-provided equipment by default.
- Biio inspects damage case by case.
- Trainer can be charged if Biio determines the trainer is responsible.
- Damage reports can trigger trainer quality review.

### 18. Reviews and Moderation

Students can review trainers after attending a class.

Review fields:

- Student.
- Trainer.
- Class.
- Rating.
- Comment.
- Created timestamp.
- Moderation status.
- Admin moderation notes.

Review statuses:

- Pending moderation.
- Approved/public.
- Rejected/hidden.
- Internal-only.

Rules:

- Reviews become public only after Biio moderation.
- Reviews should be available internally for quality monitoring.
- Reviews from students who did not attend should not be accepted in normal flow.

Quality trigger:

- Two consecutive approved reviews below 3.5 trigger a trainer quality review task.

### 19. Trainer Conduct Enforcement

Trainer conduct statuses:

- Active.
- Flagged.
- Booking-restricted.
- Suspended.
- Banned.

Fault levels:

- Minor.
- Medium.
- Severe.

Conduct record fields:

- Trainer.
- Status.
- Fault level.
- Reason.
- Admin notes.
- Trigger source.
- Created timestamp.
- Resolved timestamp.

Quality-review triggers:

- Two consecutive approved reviews below 3.5.
- Two cancellations in a row within two weeks.
- Repeated payment-validation delays.
- Equipment damage report linked to trainer or booking.
- Severe complaint, safety issue, fraud, harassment, or access/security issue.

Rules:

- Triggers create admin review tasks.
- Triggers do not automatically ban a trainer.
- Admin decides the outcome: no action, warning, flag, booking restriction, suspension, or ban.
- Flagged trainers may be restricted from multiple bookings.
- Booking-restricted trainers may require admin approval before additional bookings.

### 20. Admin Operations

The admin prototype must support:

- User lookup and profile inspection.
- Trainer onboarding review.
- Trainer public profile creation/editing.
- Trainer status and conduct management.
- Cube category management.
- Cube management.
- Availability management.
- Pricing management.
- Booking inspection and override.
- Payment record inspection and manual adjustment.
- Class and roster inspection.
- Payment-proof log inspection.
- Review moderation.
- Recurring slot request review.
- Cancellation and future-discount request review.
- Messy-cube strike recording.
- Equipment damage report management.
- Additional equipment request management.
- WhatsApp support and emergency contact configuration.
- Basic utilization and revenue reporting.

Admin record views should prioritize operational clarity over analytics polish.

### 21. Reporting and MVP Metrics

The prototype should expose enough data to evaluate the MVP.

Metrics:

- Active trainers.
- Approved trainers.
- Trainer onboarding conversion.
- Monthly complimentary-session usage.
- Repeat trainer booking rate.
- Cube utilization by hour/day/week.
- Revenue per cube per week.
- Monthly break-even marker per cube if configured.
- Class occupancy.
- Student reservations by status.
- Average time from student proof upload to trainer action.
- Cancellation rate.
- Dispute/support issue count.
- Messy-cube strikes.
- Equipment damage reports.
- Manual admin interventions per booking.

Expansion gate reporting:

- Each cube should be able to report progress toward 60% total weekly utilization or monthly break-even before Biio opens the next cube.

## State Models

### Trainer Lifecycle

```text
registered -> onboarding draft -> submitted -> corrections requested -> submitted -> approved -> active
                                                                    -> rejected
active -> flagged -> booking-restricted -> suspended -> active
active -> banned
suspended -> banned
```

### Booking Lifecycle

```text
draft -> payment pending -> confirmed -> completed
                         -> cancelled by trainer
                         -> cancelled by Biio
confirmed -> cancellation requested -> cancelled by trainer
confirmed -> no-show
```

### Class Lifecycle

```text
draft -> published -> enrollment closed -> completed
                 -> cancelled
```

### Reservation Lifecycle

```text
proof pending -> proof uploaded -> pending trainer review -> accepted -> attended
                                                       -> rejected
                                                       -> correction requested -> proof uploaded
accepted -> no-show
accepted -> cancelled
```

### Review Lifecycle

```text
submitted -> pending moderation -> approved/public
                              -> rejected/hidden
                              -> internal-only
```

## Prototype Data Objects

The prototype should model these entities:

- User.
- Role.
- Trainer profile.
- Trainer onboarding submission.
- Trainer document.
- Trainer membership.
- Cube category.
- Cube.
- Equipment item.
- Amenity.
- Availability slot.
- Pricing rule.
- Booking.
- Booking payment.
- Booking terms acceptance.
- Recurring slot request.
- Class.
- Student reservation.
- Student payment proof.
- Payment confirmation log.
- Notification.
- Access instruction/code record.
- Cancellation record.
- Future-discount request.
- Review.
- Conduct record.
- Quality review task.
- Messy-cube strike.
- Equipment damage report.
- Additional equipment request.
- Support contact configuration.
- Admin audit note.

## Acceptance Criteria

The prototype is functionally acceptable when:

1. A trainer can register, submit onboarding details and at least one supporting file, and wait for admin approval.
2. An admin can approve the trainer and create or edit the trainer's public profile.
3. A trainer can view cube availability, see price/equipment/location details, accept terms, and create a booking.
4. A trainer-to-Biio payment record can be attached to the booking and move the booking to confirmed.
5. Monthly complimentary-session usage is tracked without making cube rental free.
6. A trainer can create and publish a class linked to the confirmed booking.
7. A student can register, browse classes, view trainer details, view trainer payment details, upload payment proof, and see reservation status.
8. The trainer receives an in-app notification after proof upload and can accept, reject, or request correction.
9. Uploaded proof reserves a capacity spot until the trainer resolves it.
10. Enrollment closes when accepted students reach trainer-defined capacity or when the trainer manually closes enrollment.
11. Admin can inspect booking, payment, roster, payment-proof, and class records.
12. Smart-lock access instructions are available only to the trainer according to the release window.
13. Trainer cancellation policy outcomes can be recorded, including penalty and future-discount review cases.
14. Student reviews can be submitted after attendance and moderated before becoming public.
15. Conduct triggers create admin-visible quality review tasks.
16. Admin can record messy-cube strikes, equipment damage, and additional equipment requests.
17. The prototype exposes enough reporting to evaluate utilization, revenue, trainer activation, payment-proof latency, cancellations, and manual intervention.

## Key Prototype Assumptions

- Student registration is required before reservation, not necessarily before browsing.
- A trainer onboarding submission requires at least one supporting file, because the exact absolute minimum document set remains open.
- Payment gateway integration may be simulated in the earliest prototype as long as payment records store Wompi/PSE-compatible references and statuses.
- Smart-lock hardware integration may be simulated in the earliest prototype as long as access-release timing and trainer-only visibility are modeled.
- Admin can manually override operational states during prototype testing.
- Student waivers remain outside Biio's MVP software unless legal validation changes this.
- Biio's injury/liability position and trainer contract terms require legal validation before public launch.

## Open Items Before Production Launch

These should not block the prototype spec, but must be resolved before real launch:

- Local legal, tax, insurance, waiver, and consumer protection validation for Cúcuta, Colombia.
- Exact minimum trainer onboarding document/input requirements.
- Supported upload file types and file size limits.
- Exact post-session reset checklist items.
- Exact process for verifying messy-cube strikes.
- Exact process for determining equipment damage responsibility.
- Exact "next hour" rounding rule for access code expiry when bookings do not align to hourly boundaries.
- Exact threshold for repeated payment-validation delays.
- Whether students can browse class listings before account creation.
- Public trainer contact visibility rules outside confirmed/reserved class context.

## Recommended Prototype Build Slices

### Slice 1: Operator-Managed Booking Core

Build role accounts, trainer onboarding, cube/category records, availability, pricing, trainer booking, terms acceptance, and trainer-to-Biio payment status tracking.

Goal:

- Biio can approve trainers and confirm paid cube bookings without double booking.

### Slice 2: Class Storefront and Student Reservation

Build class publication, public class browsing, student accounts, trainer payment details, proof upload, trainer validation, roster, and capacity holds.

Goal:

- Trainers can sell class spots directly and manage student confirmation.

### Slice 3: Operations and Trust Controls

Build access instructions, cancellation tracking, recurring slot requests, reset checklist, reviews, conduct statuses, incidents, and admin inspection views.

Goal:

- Biio can operate real sessions and monitor quality.

### Slice 4: MVP Measurement

Build basic reporting for utilization, revenue, active trainers, repeat bookings, class occupancy, proof-validation time, cancellations, incidents, and admin interventions.

Goal:

- Biio can decide whether the MVP is validating the business model.
