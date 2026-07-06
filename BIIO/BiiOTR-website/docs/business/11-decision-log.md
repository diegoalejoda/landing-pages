# Decision Log

Use this file to record important business, product, and technical decisions.

## Format

```text
Date:
Decision:
Status: Proposed | Accepted | Rejected | Superseded
Context:
Rationale:
Consequences:
Owner:
```

## Decisions

### 2026-05-24: Remaining prototype MVP workflow rules

Status: Accepted

Context:

Biio needed final workflow rules before creating an MVP prototype functionality spec.

Decision:

The following MVP rules are accepted:

- Incorrect payment proof is handled by the trainer. Any supported proof upload reserves a spot against the trainer-defined class capacity.
- Minimum booking duration is 1 hour.
- No separate fixed buffer is required; buffer/reset is handled through the 45-minute class recommendation.
- Recurring slots are requested during booking and reviewed/approved by Biio.
- Trainers can edit their public profile after approval.
- Three messy-cube strikes revoke trainer membership.
- Two cancellations in a row within two weeks triggers trainer quality review.
- WhatsApp support hours are 7:00 AM to 10:00 PM.

Rationale:

These rules close the main functional gaps needed to define trainer, student, and Biio operator prototype workflows.

Consequences:

The prototype spec can now be drafted around trainer/student experiences, lightweight Biio administration, booking/payment-proof logs, recurring slot requests, and conduct controls.

### 2026-05-24: Initial cube categories

Status: Accepted

Context:

Biio will support different cube categories/types with different equipment and pricing.

Decision:

The first cube categories are Functional, Recovery/Mobility, and Strength-Light.

Category-specific equipment and pricing are deferred for later and are not required to prototype the MVP.

Rationale:

These categories fit the cube's flexible, mobility-first, resistance-based concept without relying on heavy machines.

Consequences:

The MVP should model cube categories and allow each category to define equipment, amenities, capacity, pricing, and suitable training formats.

### 2026-05-24: Class duration cap and 45-minute recommendation

Status: Accepted

Context:

Biio needs a class duration rule that supports high-intensity sessions while leaving time for preparation and equipment reset.

Decision:

Class duration is capped at 60 minutes. A 45-minute session is recommended. If a trainer needs more than 45 minutes, they should be advised to request a 2-hour booking for one session.

Rationale:

The 45-minute recommendation supports the training philosophy and leaves time to prepare and organize equipment before the next session.

Consequences:

The MVP should cap class duration at 60 minutes, display 45 minutes as the recommended duration, and advise 2-hour booking when trainers need more than 45 minutes.

### 2026-05-24: Franchise deferred until after expansion beyond one city

Status: Accepted

Context:

Biio has mentioned franchise potential, but the business first needs to prove and expand the company-owned model.

Decision:

Franchise should only be mentioned as a future concept. It should not be fleshed out until Biio expands beyond one city.

Rationale:

The business needs operating evidence, repeatable cube deployment, utilization data, and multi-city learning before designing franchise standards, economics, and controls.

Consequences:

The MVP should not include franchise workflows, franchise standards, franchise economics, or a franchise portal. Documentation may mention franchise as a future possibility only.

### 2026-05-24: Expansion gate for opening next cube

Status: Accepted

Context:

Biio plans fast cube expansion but needs a threshold to avoid expanding before demand and economics are validated.

Decision:

Before opening the next cube, an existing cube should reach 60% total weekly utilization or monthly break-even.

Rationale:

This provides a measurable utilization/economic gate while still allowing growth if the cube is financially sustainable.

Consequences:

Reporting should track weekly utilization and monthly break-even status per cube.

### 2026-05-24: MVP accounting tracking scope

Status: Accepted

Context:

Biio needs to define what financial records must be tracked in the first version.

Decision:

The MVP should track trainer payments to Biio, cube rental payments, membership payments, and Wompi/PSE transaction IDs.

Rationale:

These records support core revenue tracking and payment reconciliation for Biio's trainer-to-company payment flows.

Consequences:

The MVP payment model should store gateway transaction IDs and payment records tied to trainers, memberships, and cube bookings.

### 2026-05-24: Spanish-only MVP

Status: Accepted

Context:

Biio's MVP launch market is Cúcuta, Colombia.

Decision:

The MVP should support Spanish only.

Rationale:

Spanish-only reduces content, UX, support, and translation complexity for the launch market.

Consequences:

The MVP does not need multilingual content management. Future multilingual support can be considered after validation.

### 2026-05-24: MVP notification channel

Status: Accepted

Context:

Biio needs to define communication channels for MVP without adding unnecessary delivery complexity.

Decision:

MVP notifications should be in-app only. Users may link a WhatsApp number for contact/support purposes.

Rationale:

In-app notifications reduce channel complexity while WhatsApp remains available for support, emergency contact, and direct trainer/student communication.

Consequences:

The MVP should include an in-app notification model. It does not need email, SMS, push, or automated WhatsApp notifications in the first version.

### 2026-05-24: Biio admin role without full admin-dashboard-first scope

Status: Accepted

Context:

The MVP should focus first on trainer and student experiences while still giving Biio enough operational control and visibility.

Decision:

The MVP does not need a full admin dashboard as the primary build focus, but it must include a Biio administrative role and architecture. Biio must be able to manage or inspect trainer profiles, user profiles, usage, classes, bookings, trainer/student relationships, and payment confirmation logs per booking.

Rationale:

The business needs operational visibility to confirm how many students booked with a trainer and whether payment was validated with uploaded proof, but the first product experience should prioritize trainer and student workflows.

Consequences:

The architecture must include role-based access, audit/log records, profile administration, booking/class inspection, usage tracking, and payment proof validation logs even if the initial admin UI is lightweight.

### 2026-05-24: Responsive web app first

Status: Accepted

Context:

Biio needs to choose the first software delivery format for MVP.

Decision:

The first version should be a responsive web app that can later be ported to mobile.

Rationale:

Responsive web reduces initial build and distribution complexity while still supporting trainers, students, and admins across devices.

Consequences:

The MVP should avoid mobile-only assumptions. UI, authentication, notifications, and core workflows should be designed so a later mobile app is feasible.

### 2026-05-24: Emergency WhatsApp contact

Status: Accepted

Context:

Biio needs an emergency or urgent issue contact path during classes.

Decision:

Emergency contact is available through WhatsApp in the app. During MVP, this WhatsApp contact is operated by Biio employees/founders.

Rationale:

This keeps emergency/urgent support simple and reachable during the early operating phase.

Consequences:

The MVP should expose emergency WhatsApp contact information in relevant app contexts. Biio still needs to define exact support hours and escalation steps.

### 2026-05-24: Facility-only insurance position

Status: Proposed

Context:

Biio needs a working insurance and liability assumption before implementation planning.

Decision:

Biio's current position is facility/location insurance only. Biio is not responsible for harm to people the trainer brings into the premises or for the trainer's own physical harm. Trainer insurance is not required in the current MVP assumption.

Rationale:

This aligns with the model where the trainer controls the class, student relationship, payment, and participant activity.

Consequences:

Trainer booking terms must clearly state Biio's responsibility boundaries. This position requires legal validation before launch.

### 2026-05-24: Student waiver handled directly between trainer and student during MVP

Status: Proposed

Context:

Students pay and communicate directly with trainers in the MVP, while Biio's contractual relationship for premises booking is with the trainer.

Decision:

Any student waiver or acceptance is handled directly between trainer and student during MVP. Biio's required contract is with the trainer when booking the premises through the Biio application.

Rationale:

This aligns legal/operational responsibility with the MVP payment and communication model.

Consequences:

Biio does not need student waiver management in the MVP unless legal validation requires it. This should be legally reviewed before launch.

### 2026-05-24: Trainer injury responsibility in booking contract

Status: Proposed

Context:

Biio needs a clear responsibility model for student injuries during trainer-led classes.

Decision:

The trainer is responsible for student injuries during class as indicated in the contract accepted when booking the premises through the Biio application.

Rationale:

The trainer controls the class activity, instruction, intensity, and participant management during the session.

Consequences:

The MVP should require trainer acceptance of booking terms and store terms version plus acceptance timestamp. This responsibility model must be legally validated before launch.

### 2026-05-24: Class-hours support channel

Status: Accepted

Context:

Trainers and students need a practical way to reach Biio during class-related issues.

Decision:

The class-hours support channel is WhatsApp.

Rationale:

WhatsApp is a familiar, low-friction support channel for the launch market and can handle access, class-day, operational, and urgent coordination issues during MVP.

Consequences:

The MVP should expose the relevant WhatsApp support contact in appropriate booking, access, and class contexts. Support ownership and support hours still need definition.

### 2026-05-24: Trainer equipment use and additional equipment requests

Status: Accepted

Context:

Biio needs to control equipment quality, safety, reset complexity, and cube consistency.

Decision:

Trainers may only use Biio-provided equipment by default. Trainers can request additional equipment from Biio.

Rationale:

This protects equipment standards and reduces operational risk while still allowing trainers to influence future equipment availability.

Consequences:

The MVP should allow trainers to submit additional equipment requests and allow admins to approve, reject, or mark requests unavailable.

### 2026-05-24: Equipment damage responsibility

Status: Accepted

Context:

Biio needs a fair process for handling damaged equipment without automatically blaming trainers.

Decision:

Biio inspects equipment damage case by case. The trainer can be charged if Biio determines the trainer is responsible.

Rationale:

Case-by-case inspection avoids unfair automatic charges while protecting Biio from equipment losses caused by misuse or negligence.

Consequences:

The MVP should support equipment damage reports, inspection status, responsibility decision, potential trainer charge, and conduct-review linkage.

### 2026-05-24: Cleaning and post-session reset responsibility

Status: Accepted

Context:

Biio needs a repeatable cleaning and reset model so cubes remain usable between sessions without requiring full staff intervention after every class.

Decision:

Trainers must reset equipment after each class/session. Staff handles cleaning twice per day. Cleaning is included in the membership price. The app should provide post-session checklist/instructions. Penalties may apply if the cube is left messy.

Rationale:

This balances operational autonomy with basic facility quality control. Trainers handle immediate reset, while staff handles scheduled cleaning.

Consequences:

The MVP should include post-session reset instructions/checklist and admin ability to record messy-cube issues or penalties.

### 2026-05-24: Cube access method

Status: Accepted

Context:

Biio needs an access process that supports autonomous cube usage while still allowing support when needed.

Decision:

The primary cube access method is a smart lock with code. Staff can attend on site if necessary.

Only the trainer receives the smart-lock code. The code is provided one hour before class starts, is unique per trainer, becomes valid 5 minutes before booking start time, and stops working when the next class/session starts. If there is no next class/session immediately after, it stops working on the next hour.

Rationale:

Smart-lock access supports operational autonomy and reduces staffing needs, while staff backup helps handle exceptions, onboarding, or access problems.

Consequences:

The software should support access instructions or code status for confirmed bookings. Students should not receive smart-lock codes in MVP. If future booking durations do not align cleanly to hour boundaries, the exact "next hour" rounding rule should be defined.

### 2026-05-24: Student refund requests handled directly with trainer

Status: Accepted

Context:

In the MVP, students pay trainers directly using trainer payment details. Biio does not collect student class payments.

Decision:

If a student wants to cancel or request a refund after paying, the student contacts the trainer directly. Biio is not the normal intermediary for student-to-trainer refunds during MVP.

Rationale:

This is consistent with the payment model where Biio sells cube bookings, not student class spots, and avoids marketplace payment/refund complexity in the MVP.

Consequences:

The app should clearly expose trainer contact/payment information and communicate that class payment/refund resolution is direct with the trainer. Biio may still intervene when issues become conduct, safety, repeated-quality, or platform trust concerns.

### 2026-05-24: Trainer cube-booking cancellation policy

Status: Proposed

Context:

Trainer cancellations affect Biio's cube utilization, student trust, trainer flexibility, and refund/rebooking operations.

Decision:

If a trainer cancels at least 48 hours before the class/session, the trainer may receive a refund or rebook into another slot with the same hourly price or a lower hourly price.

If a trainer cancels 24 hours before the class/session, Biio refunds 50% to the trainer, keeps the other 50% as a cancellation penalty, and the trainer profile should receive a penalty signal.

If a trainer cancels under 24 hours before the class/session, the booked hour is not reimbursed. The trainer may initiate a request for a discount on a future booking.

If a trainer cancels after students have paid directly, the trainer must refund students directly or reschedule the class. If the trainer reschedules, the trainer may initiate a request for a discount on a future Biio booking.

Future-booking discount requests are always manually reviewed by Biio during MVP.

Rationale:

The policy gives trainers flexibility far enough in advance while discouraging late cancellations that harm utilization and student experience.

Consequences:

The software should track cancellation time, refund/rebooking eligibility, rebooking price constraints, 50% retained penalty, 50% trainer refund, no-reimbursement under-24h cases, future-discount requests, manual review status for those requests, student-facing resolution choice, and profile penalty signals.

### 2026-05-24: Trainer conduct flags, bans, and reviews

Status: Accepted

Context:

Biio needs a way to manage trainer quality after approval, not only during initial vetting.

Decision:

Biio can flag trainer accounts, restrict flagged trainers from making multiple bookings, and ban accounts for severe faults. Students should be able to rate trainers and leave comments after attending classes. Reviews become public only after Biio moderation.

Two consecutive approved student reviews below 3.5 should trigger a trainer quality review. Repeated cancellations, repeated payment-validation delays, and equipment damage reports should also trigger trainer quality review.

Rationale:

Trainer behavior directly affects student trust, cube quality, operational reliability, and Biio's brand. Reviews and enforcement tools provide early quality-control signals and action paths.

Consequences:

The MVP should support trainer conduct status, admin notes, booking restrictions, ban status, student ratings, student comments, review moderation before public display, and quality-review triggers for low reviews, repeated cancellations, repeated payment-validation delays, and equipment damage reports.

### 2026-05-24: Trainer conduct documentation

Status: Accepted

Context:

Biio needs a lightweight written reference for minor, medium, and severe trainer faults.

Decision:

Trainer conduct levels, example enforcement actions, and possible expulsion reasons are documented in `docs/business/13-trainer-conduct-and-reviews.md`.

Rationale:

A light policy reference makes enforcement more consistent before the business has a full legal or operations handbook.

Consequences:

The document should be refined before launch and aligned with legal terms, trainer agreements, and platform rules.

### 2026-05-24: Monthly complimentary non-member session and membership conversion

Status: Accepted

Context:

Biio wants to reduce trainer activation friction while still collecting trainer information and converting serious trainers into documented, approved, paying members.

Decision:

A non-member trainer may book one complimentary session per month without paying a membership fee. This flow should register the trainer and capture contact information.

Complimentary means the membership requirement is waived for that monthly session. It does not mean the cube rental is free. The trainer still pays the booked cube time, usually one hour.

Trainer documentation/information and membership are required to book beyond the allowed non-member monthly limit.

Rationale:

The monthly complimentary session helps trainers experience the cube and stay engaged before committing, while the documentation and membership requirement creates a path from trial to serious platform participation.

Consequences:

The software must track monthly complimentary-session usage, membership-waived status, cube rental payment status, membership status, trainer documentation status, and booking eligibility. Product language should describe this as a complimentary session, not as a free booking.

### 2026-05-24: Flexible trainer approval and company-assisted profile creation

Status: Accepted

Context:

Biio will manually vet trainers before they can book cubes. The business needs to define whether formal certification is mandatory and how uploaded documents are used.

Decision:

Trainer document upload is mandatory during onboarding. Formal certification and institutional records are not mandatory in every case. Biio can approve trainers through manual vetting using experience, references, social proof, uploaded documents, certification, or other supporting information.

Uploaded documentation is also used to speed review and help Biio generate the first version of the trainer's public profile.

The platform should suggest useful onboarding items such as ID, profile photo, short bio, training experience, social media links, sample class/program, references, bank account details, and emergency contact. Trainers should be encouraged to provide as much as possible, but not every suggested item is individually mandatory.

Rationale:

This gives Biio flexibility to onboard strong trainers who may not fit one credential path while still preserving manual quality control.

Consequences:

The MVP should require a trainer onboarding submission with supporting documentation, support admin review, trainer approval states, and company-assisted profile creation. It does not need automatic institutional credential validation.

### 2026-05-24: Initial trainer segment

Status: Accepted

Context:

Biio needs to define the first supply-side customer segment for MVP validation.

Decision:

The ideal first trainer segment is independent personal trainers and functional training coaches.

Rationale:

These trainers are aligned with the cube's flexible, mobility-first, resistance-based concept and are likely to benefit from professional space without owning or leasing a full gym.

Consequences:

Early positioning, vetting, onboarding, validation interviews, and MVP workflows should be optimized for these trainer types before expanding to other segments.

### 2026-05-24: Default cube and class capacity

Status: Accepted

Context:

Capacity affects safety, class economics, trainer experience, student experience, and software enrollment rules.

Decision:

The default maximum safe capacity is six participants plus the trainer. The initial cube categories Functional, Recovery/Mobility, and Strength-Light all use this same maximum capacity. Trainers may set a lower class capacity but cannot exceed the cube or cube category maximum.

Rationale:

Six participants supports small-group personalized training while preserving mobility, equipment access, and class quality.

Consequences:

The software must enforce maximum capacity at class creation and enrollment. Admins should be able to configure capacity by cube or category for future variations.

### 2026-05-24: Cube categories with different equipment and pricing

Status: Accepted

Context:

Biio's cube model may expand beyond a single standardized room setup.

Decision:

Biio will support different cube categories or types with different equipment and pricing.

Rationale:

Different trainers and class formats may require different equipment, amenities, capacities, and price points. Cube categories allow the platform to match trainer needs more precisely and support differentiated pricing.

Consequences:

The software should model cube category/type separately from individual cubes. Trainer booking should show category, equipment, capacity, and price clearly. The business should avoid creating too many categories before utilization data supports them.

### 2026-05-24: Cube training philosophy and equipment direction

Status: Accepted

Context:

Biio needs a clear fitness concept behind the cube so the space, equipment, trainers, and customer experience do not become a generic gym rental.

Decision:

The cube will focus on flexible, mobility-first, resistance-based, high-intensity training. It will include free weights, functional training equipment, mats, mirrors, sound system, air conditioning, lockers, shower/bathroom access, elastic bands, and rubber resistance equipment.

Heavy weight machines and large fixed equipment will not be part of the initial cube concept.

Rationale:

The goal is to support effective muscular development and active metabolism without depending on heavy loads. The cube should enable shorter, highly active, personalized, fun sessions, usually around 45 minutes and generally not more than one hour.

Consequences:

The cube should be designed as a flexible, chameleonic space that adapts to different trainers and class formats. The software should expose cube equipment and amenities to trainers, and class records should support training style and duration.

### 2026-05-24: Multi-location cube deployment

Status: Accepted

Context:

Biio plans to expand beyond the first cube quickly, and future cubes may not be in the same physical facility.

Decision:

Future cubes may be deployed in different locations and neighborhoods.

Rationale:

The platform and operating model need to support distributed supply, location-specific access instructions, local demand differences, and location-level performance tracking.

Consequences:

The MVP should include address and neighborhood fields for cubes. Trainer and student views should expose relevant location information. Admin reporting should eventually support cube-level and location-level analysis.

### 2026-05-24: Cube ownership and future franchise direction

Status: Accepted

Context:

Biio needs to define whether cubes are controlled directly by the company or supplied through partners.

Decision:

Initial cubes will be owned by Biio. Franchise remains a future concept only and should not be fleshed out until Biio expands beyond one city.

Rationale:

Starting with Biio-owned cubes gives the business more control over quality, operations, pricing, and customer experience during MVP validation.

Consequences:

The MVP does not need a franchise management system, franchise standards, or franchise economics. Documentation should revisit the topic after multi-city expansion.

### 2026-05-24: Initial cube supply and expansion cadence

Status: Accepted

Context:

Biio needs to define the starting physical supply and growth assumptions before software planning.

Decision:

Biio will launch the MVP with one cube in Cúcuta. The business will begin building the second cube immediately, with a target of launching one new cube every three months.

Rationale:

The business is designed for fast physical deployment, so the platform must support adding cubes and locations without redesigning the product.

Consequences:

The software must support multiple cubes from the beginning, even if only one cube exists at launch. Operational documentation should include a repeatable new-cube setup process.

### 2026-05-24: Trainer file uploads for vetting

Status: Accepted

Context:

Biio will personally vet instructors before allowing them to book cubes. File uploads can reduce manual back-and-forth and speed up review.

Decision:

The trainer onboarding flow should allow instructors or personal trainers to upload files that support the vetting process.

Rationale:

Uploaded documents make review more structured, auditable, and scalable as the trainer base grows.

Consequences:

The MVP should include file storage, admin review, upload timestamps, and approval states for trainer vetting documents.

### 2026-05-24: Instructor vetting before booking access

Status: Accepted

Context:

Biio needs to protect service quality, student trust, space safety, and operational standards before allowing trainers to rent cubes.

Decision:

Biio will personally vet instructors before granting them the ability to book cubes.

Rationale:

Manual vetting gives Biio control over the initial trainer supply and reduces the risk of low-quality or unsafe classes during the MVP.

Consequences:

The software must support trainer approval states. Unapproved trainers may register but cannot book cubes until approved by Biio.

### 2026-05-24: Local legal requirements assumption

Status: Proposed

Context:

The launch city is Cúcuta, Colombia. The business has not identified specific local legal validation requirements at this stage.

Decision:

The current working assumption is that there are no known local legal validation requirements already identified by the business, but this should be confirmed professionally before launch.

Rationale:

Software planning can continue with this assumption, while legal, insurance, waiver, tax, and liability validation remain pre-launch business tasks.

Consequences:

The docs should not treat legal compliance as fully resolved. Future operating and software decisions should leave room for waivers, trainer documentation, insurance records, or policy acknowledgements if required.

### 2026-05-24: MVP payment split

Status: Accepted

Context:

The MVP needs a clear payment flow for money owed to Biio and for class payments owed to trainers.

Decision:

Biio will collect trainer membership, registration, and cube booking payments through a company-side payment flow connected to Biio's company bank account. The recommended Colombian MVP option is Wompi with PSE as the primary method, with Nequi, Bancolombia transfer button, and cards as possible secondary methods.

Student class payments will be transferred directly from the student to the trainer. The student uploads proof of transfer in the application. The trainer is notified only after the receipt is uploaded and then manually validates the student.

Rationale:

This keeps Biio's initial revenue model focused on cube rental and reduces marketplace payment complexity during MVP.

Consequences:

The MVP must clearly separate Biio payments from trainer payments. It must also support upload, notification, manual validation, and audit trail for student transfer receipts.

### 2026-05-24: Launch market for MVP

Status: Accepted

Context:

The first implementation market needs to be defined before deciding payment methods, legal requirements, operating rules, pricing assumptions, and software scope.

Decision:

Biio will launch its MVP in **Cúcuta, Colombia**.

Rationale:

Cúcuta is the initial market for validating the cube rental model, trainer demand, student class flow, and operational requirements before expansion.

Consequences:

Future documentation and implementation planning should evaluate assumptions against Colombian and Cúcuta-specific realities.

### 2026-05-24: Structure business knowledge base before implementation

Status: Accepted

Context:

The business model and MVP concept were provided in Spanish. Before answering all open questions or implementing software, the project needs a structured knowledge base to preserve business context.

Rationale:

A structured documentation base will keep known facts, assumptions, risks, open questions, and software scope separate. This reduces the chance of building software before the business rules are clear.

Consequences:

The project will use `docs/business` as the source of truth for business context. Future implementation planning should reference these files.
