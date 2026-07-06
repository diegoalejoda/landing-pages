# Product Scope and MVP

## Product Principle

The first software version should prove the business model, not implement the full long-term marketplace.

The first version should be a **responsive web app** that can later be ported to mobile.

The MVP language should be **Spanish only**.

The MVP should prioritize:

- Trainer activation
- Independent personal trainer and functional coach onboarding
- Monthly complimentary non-member session flow
- Trainer and student user experiences first
- Cube booking
- Payment status tracking
- Class creation
- Student reservation
- Biio administrative role and architecture
- Operational control

## Recommended MVP Scope

### Trainer Interface

The trainer should be able to:

- Create an account.
- Submit required profile details.
- Upload mandatory vetting documents or supporting files during onboarding.
- Provide information that Biio can use to generate the first version of the trainer profile.
- Add bank/payment information for student payments.
- View cube availability.
- Filter or identify cubes by location/neighborhood.
- Filter or identify cubes by category/type.
- View cube equipment and amenities.
- View cube pricing.
- Book a cube.
- Receive or access smart-lock code/instructions one hour before class starts for confirmed bookings.
- Use one complimentary session per month without membership while still paying the cube rental time.
- Pay the membership or registration fee to Biio through the company-side payment flow when required for repeat booking.
- Pay the cube rental to Biio through the company-side payment flow.
- Create a class linked to a paid cube booking.
- Set class title, description, time, price, and class capacity up to the cube/category maximum.
- View student reservation requests.
- Review uploaded payment proof.
- Accept or reject students.
- Close class enrollment manually.
- Edit their public profile after approval.
- Request recurring slots during booking for Biio review and approval.

### Student Interface

The student should be able to:

- Create an account.
- Browse published classes.
- View trainer profile and class details.
- View class location/neighborhood and access instructions.
- View class duration, training style, and relevant equipment expectations when provided.
- Access WhatsApp support/contact path when needed.
- Access emergency WhatsApp contact in the app.
- Reserve or buy a class spot.
- View the trainer's payment details for the selected class.
- Upload proof of direct transfer payment to the trainer.
- See pending, accepted, rejected, or cancelled status.
- Receive in-app notifications.
- Access trainer contact details according to business rules.

### Admin Interface

The MVP does not need a full admin dashboard as the primary build focus, but it must include a Biio administrative role and architecture that can manage and inspect core operational records.

Biio should be able to:

- Manage cubes.
- Manage cube categories/types.
- Add new cubes and prepare future cube availability.
- Mark cubes as Biio-owned, with room for future owner/operator type if needed later.
- Manage cube address, neighborhood, and location-specific instructions.
- Manage smart-lock access instructions or codes.
- Configure access-code validity windows.
- Manage WhatsApp support/contact information.
- Manage emergency WhatsApp contact information.
- Manage in-app notifications.
- Manage cube equipment and amenities.
- Manage cube/category maximum capacity.
- Manage cube availability.
- Manage pricing.
- Approve or suspend trainers.
- Review trainer-uploaded vetting files.
- Create or edit the first version of a trainer's public profile.
- Allow approved trainers to edit their public profile.
- Track whether a trainer has used their monthly complimentary session.
- Track trainer membership status and booking eligibility.
- Flag trainer accounts.
- Restrict flagged trainers from making multiple bookings.
- Ban trainers for severe faults.
- Review student ratings and comments.
- Track trainer booking cancellations and cancellation penalties.
- Provide post-session reset checklist/instructions.
- Track messy-cube strikes and revoke membership after three strikes.
- Record equipment damage reports.
- Track whether trainer is responsible for damage and whether a charge applies.
- Allow trainers to request additional equipment from Biio.
- View all bookings.
- View payment statuses.
- View class occupancy.
- View usage history.
- View classes linked to trainers and students.
- View trainer/user profiles.
- View payment confirmation logs per booking.
- Confirm how many students booked with a trainer.
- Confirm whether payment was validated with proof.
- Review and approve/reject recurring slot requests.
- Handle disputes and support issues.
- Override bookings or class statuses when necessary.

## Out of Scope for First MVP

These should not be built until core demand and operations are validated:

- Automated student payment splitting.
- Biio collection of student class payments.
- Full franchise management portal.
- Partner revenue-share accounting.
- Complex dynamic pricing.
- Native mobile apps.
- Performance tracking.
- Social/community feeds.
- Advanced review systems.
- Trainer CRM.
- Loyalty programs.
- Wearable integrations.
- AI recommendations.

## MVP Success Metrics

- Number of active trainers.
- Repeat trainer booking rate.
- Cube utilization by hour and day.
- Revenue per cube per week.
- Time to launch a new cube.
- Average time from student payment upload to trainer acceptance.
- Student attendance rate.
- Cancellation rate.
- Dispute rate.
- Manual admin interventions per booking.

## Product Risk

The MVP may appear simple, but the real complexity is in state management:

- Booking availability
- Payment pending
- Payment submitted
- Payment verified
- Student accepted
- Student rejected
- Class full
- Class closed
- Booking cancelled
- Refund required
- Dispute opened

These states must be defined before implementation.

## MVP Payment Scope

The MVP has two separate payment flows:

1. **Trainer-to-Biio payments:** handled through Wompi/PSE or another enabled Wompi method and paid into Biio's company bank account.
2. **Student-to-trainer payments:** handled outside Biio's payment collection. The student transfers directly to the trainer and uploads proof of payment in the application.

The system should notify the trainer only after the student uploads the receipt. The trainer then manually accepts or rejects the student.

Biio should be able to inspect payment confirmation logs per booking, including uploaded proof, validation status, trainer action, student count, and timestamps.

## Notification Scope

The MVP should use in-app notifications only.

Users may link a WhatsApp number for contact/support purposes, but WhatsApp is not required as an automated notification channel in the MVP.

## Language Scope

The MVP should support Spanish only.

English or other languages can be considered after MVP validation.

## Future Platform Scope

Because Biio may later explore partner or franchise-operated cubes, the software should avoid hard-coding assumptions that make future owner/operator types impossible.

The MVP does not need franchise functionality, standards, economics, or a franchise portal. The concept should be revisited after Biio expands beyond one city. The data model can leave room for:

- Cube owner/operator type.
- Cube location and neighborhood.
- Cube category/type.
- Cube equipment and amenities.
- Operator contact.
- Location-level permissions.
- Location-level reporting.
- Quality status.
- Future revenue-share rules.

## Cube Category Scope

The MVP should support cube categories as data, even if only one category is active at launch.

Initial categories:

- Functional.
- Recovery/Mobility.
- Strength-Light.

Category-specific equipment and pricing are deferred and are not required to prototype the MVP.

At minimum, a category should include:

- Name.
- Description.
- Default equipment.
- Default amenities.
- Default capacity.
- Base pricing rules.
- Suitable training formats.

## Capacity Scope

The MVP should enforce capacity rules:

- Default maximum: six participants plus the trainer.
- Same maximum capacity across Functional, Recovery/Mobility, and Strength-Light.
- Trainer can set a lower student capacity per class.
- Trainer cannot set capacity above the cube/category maximum.
- Any supported payment-proof upload reserves a spot against the trainer-defined class capacity.
- Enrollment closes automatically when accepted students reach the class capacity.
- Trainer can manually close enrollment before capacity is reached.

## Class Duration Scope

The MVP should support class duration rules:

- Class duration is capped at 60 minutes.
- 45 minutes is recommended.
- The recommendation exists so trainers have enough time to prepare and leave equipment organized for the next session.
- If more than 45 minutes is required, the trainer should be advised to request a 2-hour booking for one session.

## Booking Duration and Buffer Scope

- Minimum booking duration is 1 hour.
- There is no separate fixed buffer between bookings in MVP.
- Buffer/reset time is handled through the 45-minute class recommendation within a 1-hour booking.

## Trainer Profile Generation Scope

The MVP should support a company-assisted trainer profile flow:

- Trainer submits onboarding details and required supporting documents.
- The platform suggests useful information and documents, but the trainer does not need to provide every suggested item.
- Trainer should be encouraged to provide as much as possible to accelerate Biio's review.
- Biio reviews the information.
- Biio can generate or edit the trainer's initial public profile.
- Trainer approval and profile publication are controlled by Biio.
- After approval, trainers can edit their public profile.

Formal certification and institutional records should be supported as possible uploaded documents, but they are not required for approval because Biio is not using automatic credential validation in the MVP.

Suggested trainer onboarding/profile inputs:

- ID document.
- Profile photo.
- Short bio.
- Training experience.
- Social media links.
- Sample class or training program.
- References.
- Bank account/payment details.
- Emergency contact.

## Trainer Activation Scope

The MVP should support a non-member complimentary session flow:

- Trainer registers with basic contact information.
- Non-member trainer can book one complimentary session per month without paying membership.
- Complimentary session means membership is not required; the cube rental time is still paid.
- The system tracks monthly complimentary session usage.
- For booking beyond the initial registration/contact capture flow, trainer documentation/information becomes mandatory.
- Membership is required when the trainer wants to book beyond the non-member limit of once per month.
- The system should describe this as a complimentary session, not as a free booking.

## Reviews and Conduct Scope

The MVP should include a basic review system:

- Students can rate trainers after attending a class.
- Students can leave comments about the class experience.
- Admin can view reviews and use them as part of trainer quality monitoring.
- Reviews become public only after Biio moderation.

The MVP should also support basic trainer account enforcement:

- Account flag.
- Booking restriction for flagged trainers.
- Ban status for severe faults.
- Admin notes explaining the reason for flagging, restriction, or ban.
- Quality review trigger when a trainer receives two consecutive approved reviews below 3.5.
- Quality review triggers for repeated cancellations, repeated payment-validation delays, and equipment damage reports.
- Profile penalty signal for applicable trainer cancellations.
- Repeated cancellations threshold: two cancellations in a row within two weeks.
- Messy cube penalty: three strikes revoke membership.

Detailed public reputation features can evolve later, but moderated public reviews and internal quality control should exist early.

## Cancellation Scope

The MVP should support trainer cancellation rules for cube bookings:

- Cancellation at least 48 hours before the session: refund or rebooking option.
- Rebooking should be limited to a slot with the same hourly price or a lower hourly price.
- Cancellation 24 hours before the session: 50% refund to trainer, 50% retained by Biio as penalty, and a penalty signal on the trainer profile.
- Cancellation under 24 hours: no reimbursement for the booked hour; trainer may request a discount on a future booking.
- Future-booking discount requests are always manually reviewed by Biio during MVP.

Student-to-trainer refunds remain a separate policy because students pay trainers directly in the MVP.

If a trainer cancels after students have paid directly, the trainer must either refund students directly or reschedule the class. A rescheduled class may be linked to a trainer request for a future booking discount.

If a student initiates a refund request, the student should contact the trainer directly using the trainer contact/payment information available in the app. Biio is not the normal intermediary for student-to-trainer refunds in the MVP.

## Recurring Slot Scope

Recurring slots are not automatically granted in MVP.

Trainers can request recurring slots during booking. Biio reviews and approves or rejects the request.

## Contract and Liability Scope

The trainer booking flow should include acceptance of the relevant Biio booking contract/terms.

The current business rule is that the trainer is responsible for student injuries during class, as indicated in the contract accepted when booking premises through the Biio application.

Any student waiver/acceptance is handled directly between trainer and student during MVP, aligned with their direct communication and payment relationship.

Biio's current insurance position is facility/location insurance only. Biio is not responsible for harm to people the trainer brings into the premises or for the trainer's own physical harm, subject to legal validation.

This should be legally validated before launch.

## Cleaning and Reset Scope

The MVP should support basic post-session reset instructions:

- Trainer receives or can access a post-session checklist.
- Trainer is responsible for resetting equipment.
- Staff handles cleaning twice per day.
- Cleaning is included in the membership price.
- Admin can record a messy-cube issue and apply a penalty if needed.

## Equipment Damage Scope

The MVP should support basic equipment damage handling:

- Admin can record an equipment damage report.
- Biio inspects damage case by case.
- Trainer can be marked responsible if applicable.
- Trainer can be charged if Biio determines they are responsible.
- Damage reports can also feed trainer conduct review.

## Additional Equipment Request Scope

Trainers may only use Biio-provided equipment by default.

The MVP should support a lightweight request flow:

- Trainer requests additional equipment from Biio.
- Admin reviews the request.
- Admin approves, rejects, or marks it unavailable.
- Approved equipment can be associated with a cube, booking, or future cube category.
