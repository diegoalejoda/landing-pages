# Software Implementation Context

This document should be updated only after the business rules are clarified enough to guide implementation.

## Current Software Position

The likely platform direction is a responsive web application with three role-based experiences:

- Biio admin/operator
- Trainer
- Student

The first version should be a **responsive web app** that can later be ported to mobile.

Native mobile apps should not be built for the first MVP unless launch strategy or user behavior changes materially.

## Notification Context

MVP notifications should be in-app only.

Users may link a WhatsApp number for contact/support purposes, but WhatsApp is not an automated notification channel in the MVP.

## Language Context

The MVP should be Spanish-only.

The software can be structured so future multilingual support is possible, but translation management is not an MVP requirement.

## Launch Context

The MVP launch market is **Cúcuta, Colombia**.

Software decisions should account for Colombian user behavior, payment habits, language, tax/accounting requirements, and any local legal or operational constraints that apply to fitness spaces and trainer-led services.

## Payment Context

The MVP should support two separate payment flows.

### Trainer-to-Biio Payments

Trainer membership, registration, and cube booking payments should go to Biio's company bank account.

The selected initial direction is Wompi with PSE as the primary method. Wompi-supported secondary methods may include Nequi, Bancolombia transfer button, and cards.

The system should store gateway transaction references and final statuses for accounting and booking confirmation.

MVP accounting scope:

- Trainer payments to Biio.
- Cube rental payments.
- Membership payments.
- Wompi/PSE transaction IDs.

### Student-to-Trainer Payments

Student class payments are direct transfers to the trainer.

The platform should store:

- Trainer payment details shown to the student.
- Uploaded payment proof.
- Upload timestamp.
- Trainer validation status.
- Acceptance or rejection timestamp.

The trainer should be notified only after proof of payment has been uploaded.

Students should have access to trainer contact/payment information so they can resolve refund requests directly with the trainer. Biio is not the standard intermediary for student-to-trainer refunds in the MVP.

## Core Domains

### Users and Roles

- Biio admin/operator
- Trainer
- Student
- Club or third-party account, if needed later

Trainer accounts should include approval, membership, and monthly complimentary-session usage state.

Trainer accounts should also support conduct status:

- Active.
- Flagged.
- Booking-restricted.
- Suspended.
- Banned.

A non-member trainer can book one complimentary session per month without membership. Complimentary means the membership requirement is waived; the trainer still pays the cube rental time, usually one hour.

For booking beyond the allowed non-member monthly limit, the trainer must provide onboarding documentation/information and complete the required membership flow.

The first trainer profile flow should be optimized for independent personal trainers and functional training coaches.

Document upload should be mandatory for trainer onboarding. Certification and institutional records should be modeled as optional document types, not universal requirements.

The onboarding UI should present suggested profile/vetting items and encourage trainers to provide as much as possible to accelerate review. Suggested inputs include ID document, profile photo, short bio, training experience, social media links, sample class/program, references, bank account details, and emergency contact.

### Cubes

- Cube profile
- Location
- Address
- Neighborhood
- Category/type
- Equipment
- Amenities
- Capacity
- Pricing category
- Availability
- Operational status
- Owner/operator type: Biio-owned initially; future owner/operator types may be added later after multi-city expansion.
- Access method
- Smart-lock/access instructions

The data model must support multiple cubes and multiple locations from the beginning. Biio launches with one cube, but the target expansion cadence is one new cube every three months.

Initial cubes are Biio-owned. Franchise is only a future concept after expansion beyond one city. The MVP should not implement franchise workflows.

Cube records should support structured equipment and amenities because trainers need to know whether a cube fits their class format.

Trainers may only use Biio-provided equipment by default. Additional equipment must be requested from Biio.

Expansion reporting should support tracking whether a cube has reached 60% total weekly utilization or monthly break-even.

### Cube Categories

Cube category/type should be modeled separately from individual cube records.

Initial categories:

- Functional.
- Recovery/Mobility.
- Strength-Light.

Category-specific equipment and pricing are deferred for later. The MVP prototype should support the data structure without requiring final category pricing.

A cube category should support:

- Name.
- Description.
- Default equipment.
- Default amenities.
- Default capacity.
- Base price.
- Peak/off-peak pricing rules.
- Suitable training formats.

Individual cubes may override category defaults when needed.

Default capacity should be six participants plus the trainer. Functional, Recovery/Mobility, and Strength-Light all use this same maximum capacity.

### Bookings

- Trainer
- Cube
- Date and time
- Duration
- Price
- Payment status
- Cancellation status
- Complimentary session flag
- Membership waived flag
- Membership requirement status
- Cancellation requested timestamp
- Cancellation policy outcome
- Rebooking reference, if applicable
- Profile penalty flag, if applicable
- Access code/instructions status
- Access code recipient: trainer only
- Access code release time: one hour before class
- Access code validity window: 5 minutes before booking start until the next class/session starts, or the next hour if there is no immediate next class/session
- Post-session reset checklist status, if tracked
- Booking contract/terms acceptance timestamp
- Booking contract/terms version
- Minimum duration: 1 hour
- Recurring slot request status, if requested

### Classes

- Linked cube booking
- Trainer
- Title
- Description
- Training style
- Duration
- Price to student
- Capacity
- Enrollment status
- Published/unpublished state

Class capacity must not exceed the linked cube/category maximum. Trainers may set a lower limit.

Class duration should be capped at 60 minutes. The UI should recommend 45 minutes and advise a 2-hour booking if more than 45 minutes is required for one session.

### Student Reservations

- Student
- Class
- Payment proof
- Trainer validation status
- Attendance status
- Trainer validation timestamp
- Proof upload timestamp
- Validation actor
- Capacity hold status

Any supported payment-proof upload should reserve one spot against the trainer-defined class capacity, even before trainer validation. Incorrect proof/payment issues are handled directly by the trainer.

### Payment Confirmation Logs

The MVP should keep payment confirmation logs per booking/class reservation:

- Booking/class.
- Trainer.
- Student.
- Uploaded proof file.
- Upload timestamp.
- Validation status.
- Validation timestamp.
- Trainer action: accepted, rejected, correction requested.
- Admin/Biio visibility.

### Reviews

- Student
- Trainer
- Class
- Rating
- Comment
- Review status: pending moderation, approved/public, rejected/hidden, or internal-only
- Created timestamp
- Admin moderation notes, if needed

Student reviews should become public only after Biio moderation.

The system should trigger a trainer quality review when:

- A trainer receives two consecutive approved reviews below 3.5.
- A trainer has repeated cancellations.
- A trainer has repeated payment-validation delays.
- An equipment damage report is filed.

### Trainer Conduct

- Trainer
- Status
- Fault level
- Reason
- Admin notes
- Booking restriction rules
- Created timestamp
- Resolved timestamp, if applicable
- Trigger source, such as manual admin action, severe incident, two consecutive reviews below 3.5, repeated cancellations, repeated payment-validation delays, or equipment damage report

Messy-cube reports and failure to reset equipment can also create conduct notes or penalties.

Equipment damage reports should support case-by-case inspection, responsibility finding, and potential trainer charge.

Repeated cancellation threshold: two cancellations in a row within two weeks.

Messy-cube penalty: three strikes revoke membership.

### Cancellation Rules

The MVP should support trainer cube-booking cancellation rules:

- 48h or more before session: refund or rebooking option.
- Rebooking target must be same hourly price or lower hourly price.
- 24h before session: refund 50% to trainer, retain 50% as Biio cancellation penalty, and apply profile penalty signal.
- Under 24h: no reimbursement for the booked hour; trainer may request a discount on a future booking.

The system should keep trainer-to-Biio cube booking cancellation separate from student-to-trainer class refund handling.

Future-booking discount requests should be represented as an admin-reviewable request in the MVP. They are always manually reviewed by Biio during MVP; no automatic discount approval is required in the first version.

When trainer cancellation affects students who paid directly, the system should support recording the trainer's selected resolution:

- Direct student refund.
- Class reschedule.
- Future Biio booking discount request, if tied to reschedule.

Student-initiated refund requests do not require Biio payment handling in MVP. At most, the system may support a complaint/report path if direct resolution fails or indicates trainer misconduct.

### Recurring Slots

Recurring slots must be requested during booking and reviewed/approved by Biio.

The MVP should track:

- Requesting trainer.
- Requested cube/time pattern.
- Request status.
- Biio decision.
- Decision timestamp.

### Access Rules

Smart-lock access codes should be:

- Issued only to the trainer.
- Released one hour before class starts.
- Unique per trainer.
- Valid starting 5 minutes before booking start time.
- Valid until the next class/session starts.
- If no next class/session exists immediately after, valid until the next hour.

Students should not receive smart-lock codes in MVP.

### Support

Class-hours support channel is WhatsApp.

The MVP should store or display the appropriate WhatsApp support contact where relevant, especially around booking details, access instructions, and class-day issue flows.

Emergency contact should also be available through WhatsApp in the app. During MVP, this WhatsApp contact is operated by Biio employees/founders.

WhatsApp support hours are 7:00 AM to 10:00 PM.

### Contract Acceptance

Trainer booking should require acceptance of the current Biio booking contract/terms.

The system should store:

- Accepted terms version.
- Acceptance timestamp.
- Trainer user ID.
- Booking ID.

Current business rule: trainer is responsible for student injuries during class as stated in the booking contract. This requires legal validation before launch.

Any student waiver/acceptance is handled directly between trainer and student during MVP. Biio does not need student waiver management in the first version unless legal validation changes this requirement.

Biio's current insurance position is facility/location insurance only. Biio is not responsible for harm to people the trainer brings into the premises or for the trainer's own physical harm, subject to legal validation.

### Cleaning and Reset

The MVP should support post-session reset instructions/checklist for trainers.

Rules:

- Trainer resets equipment after each class/session.
- Staff cleans twice per day.
- Cleaning is included in membership.
- Admin can record messy-cube issues and penalties.
- Three messy-cube strikes revoke trainer membership.

### Equipment Damage

The MVP should support equipment damage reports:

- Report source.
- Cube.
- Booking, if linked.
- Trainer, if linked.
- Description.
- Photos/files, if available.
- Inspection status.
- Responsibility decision.
- Trainer charge status, if applicable.
- Conduct-review trigger, if applicable.

### Additional Equipment Requests

The MVP should support lightweight additional equipment requests:

- Trainer.
- Requested equipment.
- Reason or intended use.
- Related cube/category/booking, if applicable.
- Admin status: pending, approved, rejected, unavailable.
- Admin notes.

### Admin Controls

The MVP does not need to prioritize a full administrative dashboard UI first, but it must include an administrative role and architecture for Biio to manage and inspect key records.

- Cube management
- Cube category management
- New cube setup
- Location and neighborhood management
- Equipment and amenity management
- Access instruction/code management
- WhatsApp support/contact configuration
- Emergency WhatsApp contact configuration
- Trainer approval
- Trainer document review
- Trainer membership status
- Monthly complimentary-session usage
- Trainer conduct status
- Review moderation
- Trainer/user profile administration
- Usage tracking
- Class and booking inspection
- Payment confirmation log inspection
- Pricing management
- Booking oversight
- Dispute handling
- Manual overrides

The MVP admin interface does not need a franchise management portal. Cube records can leave room for future ownership/operator type, but franchise functionality should not be fleshed out now.

### Files

The MVP should support file uploads for:

- Trainer vetting documents.
- Student proof-of-payment receipts.

Each file should be linked to the relevant user, workflow, upload timestamp, and review status.

Trainer vetting documents may also be used by Biio to generate the trainer's initial public profile.

### Trainer Profiles

The MVP should support company-assisted profile creation:

- Trainer submits onboarding details.
- Trainer uploads/provides supporting documentation and profile information.
- The system suggests useful items, but does not require every suggested item.
- Admin creates, edits, or approves the initial public profile.
- Trainer receives booking access only after approval.
- Approved trainers can edit their public profile.

Trainer profile fields can be edited by approved trainers. Biio should retain administrative visibility and moderation/control where needed.

## Early Architecture Assumptions

These are assumptions, not decisions:

- Responsive web app first, with later mobile port in mind.
- Role-based access control.
- Central relational database.
- File storage for payment proof screenshots.
- File storage for trainer vetting documents.
- In-app notification layer for trainer/student updates.
- Biio admin/operator role with lightweight operational access from day one.

## Implementation Should Wait For

- Payment approach.
- Cube count and structure.
- Booking rules.
- Cancellation and refund rules.
- Detailed trainer vetting rules.
- Access control process.
- Liability and waiver requirements.
