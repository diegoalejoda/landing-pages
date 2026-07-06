# Operating Model

## Purpose

The operating model defines how Biio delivers the physical service behind the software.

The platform can only be autonomous if the physical operation has clear rules.

## Core Operating Areas

### Cube Rollout

Current decision:

- Biio will launch with one cube in Cúcuta.
- The second cube should begin development immediately after the first launch.
- The target rollout cadence is one new cube every three months.
- Future cubes may be located in different neighborhoods or physical locations.
- Initial cubes will be owned by Biio.
- Franchise remains a future concept and should not be fleshed out until Biio expands beyond one city.

Operational implications:

- Each cube needs a repeatable setup checklist.
- Equipment, access, pricing, capacity, cleaning, and maintenance standards should be reusable across cubes.
- The software should support adding new cubes and locations without engineering changes.
- Each cube needs location-specific access instructions, address details, operating notes, and support information.
- Franchise or partner-operated cubes are not part of the MVP operating model.

### Cube Equipment and Space Design

Current first-cube equipment direction:

- Free weights.
- Functional training equipment.
- Mats.
- Mirrors.
- Sound system.
- Air conditioning.
- Lockers.
- Shower/bathroom access.
- Elastic bands.
- Rubber resistance equipment.

Heavy weight machines and large fixed equipment are intentionally excluded.

Design principles:

- The space should prioritize mobility.
- The space should support resistance-based training and high-intensity intervals.
- The space should be flexible enough to adapt to different trainers and training programs.
- The layout should avoid the traditional gym station model where participants wait too long between exercises.
- The equipment set should allow participants to complete classes and pursue personalized goals.

Typical class duration:

- Target duration: around 45 minutes.
- Maximum class duration: 60 minutes.
- 45 minutes is recommended to leave enough time to prepare and organize equipment for the next session.
- If a trainer needs more than 45 minutes, they are advised to request a 2-hour booking for one session.

Operational implications:

- Each cube needs a configurable equipment inventory.
- Each cube should belong to a category/type.
- Each cube category should define default equipment, pricing logic, capacity assumptions, and suitable training formats.
- Equipment should be easy to reset between classes.
- The space should support fast transitions between exercises.
- Future cube standards should preserve this flexible, chameleonic layout.

### Ownership and Operating Control

Current decision:

- MVP cubes are Biio-owned.
- Franchise is only a future concept for after expansion beyond one city.

Open questions:

- What standards must every Biio-owned cube meet before going live?

### Cube Categories and Standards

Current decision:

- Biio will support different cube categories or types.
- Different cube categories may have different equipment and pricing.
- Initial categories are Functional, Recovery/Mobility, and Strength-Light.

Open questions:

- Which equipment belongs to each category?
- Does class duration vary by category?
- Which trainers or class formats are best suited for each category?

### Capacity

Current decision:

- Default maximum capacity: six participants plus the trainer.
- All initial cube categories use the same capacity.
- Trainers may choose a lower enrollment limit for a specific class.
- Trainers may not exceed the cube or category maximum capacity.
- Once a student uploads any supported payment-proof file, that spot is counted against the trainer-defined class capacity until the trainer resolves it.

Operational implications:

- Capacity must be enforced at booking/enrollment level.
- Admin should be able to configure capacity by cube and category.
- Class roster should distinguish between trainer and student participants.
- If a trainer manually closes enrollment before the limit is reached, no more students should be accepted unless the trainer reopens the class.

### Cube Access

Current decision:

- Primary access method: smart lock with code.
- Staff may attend on site if necessary.
- Smart-lock code is given only to the trainer.
- Code is provided one hour before the class starts.
- Code is unique for each trainer.
- Code becomes valid 5 minutes before the booking start time.
- Code remains valid during the booking time window.
- Code stops working when the next class/session starts.
- If there is no next class/session immediately after, the code stops working on the next hour.

Open questions:

- Define exact rounding rule for "next hour" if bookings do not align to hour boundaries.
- Can students enter directly, or only with the trainer?
  - Current answer: Students do not receive the smart-lock code, so access is effectively trainer-led.
- Do access rules vary by location?

### Time Control

Open questions:

- What happens if a trainer arrives late?
- What happens if a class runs over time?
- How much buffer is needed between bookings?
- Can back-to-back classes use the same cube?

### Cleaning and Reset

Current decision:

- Trainer must reset equipment after each class/session.
- Staff handles cleaning twice per day.
- Cleaning is included in the membership price.
- The app should provide a post-session checklist/instructions.
- Penalty may apply if the trainer leaves the cube messy.
- If the trainer leaves the cube messy three times, the trainer's membership is revoked.

Open questions:

- What exact items must be included in the reset checklist?
- How does Biio verify that the cube was left messy?
- How does Biio notify the trainer after each messy-cube strike?

### Equipment Management

Current decision:

- Cubes should not rely on heavy weight machines or large fixed equipment.
- Equipment should remain flexible, mobile, and suited to functional/resistance-based training.
- If equipment is damaged, Biio inspects the case.
- Trainer can be charged if Biio determines the trainer is responsible.
- Trainers may only use Biio-provided equipment by default.
- Trainers may request additional equipment from Biio.

Open questions:

- How is damage reported?
- How is responsibility determined and documented?
- What process should Biio use to approve or reject additional equipment requests?

### Trainer Vetting

Current decision:

- Trainers are not accepted automatically.
- Biio will personally vet instructors before granting them the ability to book cubes.
- Trainers must upload files during onboarding to support the vetting process.
- Formal certification is useful but not strictly required in every case.
- Institutional records are not mandatory because Biio will not perform automatic institutional validation in the MVP.
- Uploaded documentation may be used to help Biio generate the trainer's first profile version.
- The onboarding flow should suggest useful information and documents, but trainers do not need to provide every suggested item.
- More complete submissions should help Biio review and generate the first profile faster.
- Trainers can edit their public profile after approval.

Suggested onboarding items:

- ID document.
- Profile photo.
- Short bio.
- Training experience.
- Social media links.
- Sample class or program.
- References.
- Bank account/payment details.
- Emergency contact.

Open questions:

- What is the absolute minimum upload needed to submit the onboarding form?
- What file types and file size limits should be supported?
- Who inside Biio approves or rejects trainers?
- How should Biio weigh certification, references, social proof, prior experience, and uploaded documents?
- Can a trainer be suspended after approval?
- What behavior or quality standards apply?

### Trainer Conduct Enforcement

Current decision:

- Biio can flag trainer accounts.
- Flagged accounts may be restricted from making multiple bookings.
- Severe faults may result in account banning.
- Conduct reasons and fault levels are documented in [13-trainer-conduct-and-reviews.md](./13-trainer-conduct-and-reviews.md).

### Safety and Liability

Current assumption:

- There are no known local legal validation requirements identified by the business at this stage.
- This should still be professionally confirmed before launch because fitness operations, injury liability, insurance, waivers, employment/contractor treatment, and consumer protection can create obligations independent of software design.
- Trainer is responsible for student injuries during class as indicated in the trainer's contract when booking the premises through the Biio application.

Open questions:

- Who is legally responsible if a student is injured?
  - Current answer: Trainer responsibility is stated in the booking contract, subject to legal validation.
- Are waivers required?
  - Current answer: Any student waiver/acceptance is handled directly between trainer and student during MVP, aligned with their direct communication and payment relationship.
- Does Biio provide insurance?
  - Current answer: Biio provides or intends to provide facility/location insurance only.
- Does the trainer need their own insurance?
  - Current answer: Biio does not require trainer insurance in the current MVP assumption.
- Biio is not responsible for harm to people the trainer brings into the premises or for the trainer's own physical harm, subject to legal validation.
- Are there emergency procedures?
  - Current answer: Emergency contact is available through WhatsApp in the app and operated by Biio employees/founders during MVP.

### Cancellations and Refunds

Current working rule:

- Trainer cancellations 48 hours or more before the class/session may receive refund or rebooking.
- Rebooking must be for a time slot with the same hourly price or a lower hourly price.
- Trainer cancellations 24 hours before the class/session receive a 50% refund to the trainer, while Biio keeps the other 50% as a cancellation penalty. The cancellation should create a penalty signal on the trainer profile.
- Trainer cancellations under 24 hours are not reimbursed. The trainer may initiate a request for a discount on a future booking.
- If the trainer cancels after students have paid directly, the trainer must refund students directly or reschedule the class.
- If the trainer reschedules, the trainer may initiate a request for a discount on a future Biio cube booking.
- Future-booking discount requests are always manually reviewed by Biio during MVP.
- Repeated cancellations threshold: two cancellations in a row within two weeks.

Open questions:

- Can trainers cancel cube bookings?
  - Current answer: Yes, under cancellation rules.
- Can students cancel class spots?
  - Current answer: Students can contact the trainer directly to request a refund or resolution. Biio is not the payment intermediary in the MVP.
- Who refunds the student?
  - Current answer: If the trainer cancels after direct student payment, the trainer refunds students directly or reschedules the class.
  - If the student initiates the refund request, the student contacts the trainer directly.
- Does Biio refund the trainer's cube booking?
  - Current answer: 48h before may allow refund or rebooking; 24h before refunds 50% to the trainer while Biio keeps 50% as penalty.
- What happens if a trainer cancels after receiving student payments?
  - Current answer: Trainer refunds students directly or reschedules the class.

### Support

Current decision:

- Class-hours support channel: WhatsApp.
- Emergency contact is available through WhatsApp in the app.
- During MVP, WhatsApp support/emergency contact is operated by Biio employees/founders.
- WhatsApp support hours are 7:00 AM to 10:00 PM.

Open questions:

- Who monitors WhatsApp during class hours?
  - Current answer: Biio employees/founders during MVP.
- What support hours exist?
  - Current answer: 7:00 AM to 10:00 PM.
- What issues require admin intervention?

Current rule:

- Student-to-trainer refund requests are handled directly between student and trainer during MVP.
- Biio does not mediate normal refund requests because Biio does not collect the student class payment.
- Biio may intervene if the issue becomes a conduct complaint, repeated trainer problem, safety concern, or platform abuse issue.

## Operational Principle

Software should automate rules that the business has already defined. It should not hide unresolved operating decisions.
