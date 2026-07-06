# Risks and Assumptions

## Business Risks

### Ownership Model Expansion Risk

Assumption: Initial Biio-owned cubes may later support a partner or franchise model after Biio expands beyond one city.

Risk: Franchise or partner-operated cubes may create quality-control, reporting, pricing, brand, legal, and support complexity that does not exist when all cubes are company-owned.

Current position:

- Franchise is only a future concept.
- It should not be fleshed out until Biio has expanded beyond one city.

### Trainer Demand Risk

Assumption: Independent personal trainers and functional training coaches are willing to pay to rent cubes by the hour.

Risk: Trainers may prefer revenue-share, fixed gym arrangements, informal spaces, or free outdoor/client-home training.

### Trainer Vetting Consistency Risk

Assumption: Biio can approve trainers using mandatory document submission without requiring one mandatory certification or institutional validation path.

Risk: Flexible approval can speed onboarding, but it may create inconsistent quality if approval criteria are not documented clearly. Manual review also creates operational workload for Biio.

### Trainer Conduct Risk

Assumption: Trainer quality can be managed through vetting, reviews, account flags, booking restrictions, and bans.

Risk: Poor trainer behavior can damage student trust, Biio's brand, cube operations, and repeat demand if enforcement is slow or inconsistent.

### Cancellation Policy Risk

Assumption: A 48-hour refund/rebooking window and 24-hour partial recovery rule will balance trainer flexibility with Biio's utilization protection.

Risk: If cancellation rules are too flexible, Biio loses bookable inventory. If rules are too strict, trainers may resist booking. Student trust may suffer if trainer cancellations happen after students have already paid the trainer directly.

Mitigation:

- If trainer cancels after student payment, trainer must refund students directly or reschedule the class.
- Reschedule cases may support a trainer request for a future Biio booking discount.

### Review System Risk

Assumption: Student ratings and comments will help Biio monitor trainer quality.

Risk: Reviews may be biased, incomplete, retaliatory, or too sparse early on. Biio should use reviews as one quality signal, not as the only enforcement input.

### Utilization Risk

Assumption: Cubes will be booked often enough to cover fixed costs.

Risk: Utilization may be concentrated only in peak hours, leaving many hours unused.

The business intends to expand quickly, targeting one new cube every three months. Expansion should be gated by utilization, trainer repeat demand, operating quality, and payback evidence from existing cubes.

Current expansion gate:

- 60% total weekly utilization or monthly break-even before opening the next cube.

### Membership Friction Risk

Assumption: Trainers will pay a membership or registration fee.

Risk: A membership fee may reduce early adoption before trainers see value.

Mitigation:

- Non-member trainers can book one complimentary session per month without membership.
- Complimentary waives the membership requirement, not the cube rental payment.
- Membership and documentation are required for booking beyond the allowed non-member monthly limit.

Remaining risk:

- Trainers may use monthly complimentary sessions without converting to paid membership.

## Operational Risks

### Manual Payment Risk

Assumption: Bank transfer and screenshot validation are acceptable for MVP.

Risk: Manual proof validation creates delays, disputes, fraud risk, and support overhead.

The MVP intentionally separates payment responsibilities:

- Biio collects trainer membership and cube booking payments through a company-side payment gateway.
- Trainers collect student class payments directly.
- The platform only notifies the trainer after the student uploads transfer proof.

This reduces Biio's early payment orchestration complexity, but it does not eliminate reputational or support risk if students experience payment issues with trainers.

### Access Control Risk

Assumption: Trainers and students can enter and exit reliably.

Risk: Poor access control can create late starts, unauthorized entry, security issues, or poor customer experience.

This risk increases as Biio moves from one cube to multiple cubes across different neighborhoods and physical locations.

### Location Consistency Risk

Assumption: Biio can provide a consistent experience across different neighborhoods and physical locations.

Risk: Different access conditions, parking, safety perceptions, neighborhood demand, cleaning logistics, and travel times may affect utilization and customer experience by location.

### Cube Category Complexity Risk

Assumption: Different cube categories will improve trainer fit and pricing flexibility.

Risk: Too many cube types too early can complicate operations, pricing, equipment management, customer understanding, and utilization analysis.

### Cleaning and Equipment Risk

Assumption: Cubes can be reset efficiently between classes.

Risk: Equipment damage, messy rooms, or hygiene issues can reduce trust quickly.

This risk may become more difficult later if future cubes become partner-operated or franchise-operated after multi-city expansion.

Current mitigation:

- Trainer must reset equipment after each class/session.
- Staff cleans twice per day.
- App provides post-session reset checklist/instructions.
- Penalties can apply if the cube is left messy.
- Biio inspects equipment damage case by case.
- Trainer can be charged if responsible.
- Trainers use only Biio-provided equipment by default.
- Additional equipment must be requested from Biio.

### Training Philosophy Fit Risk

Assumption: Trainers and students will value a flexible cube focused on mobility, resistance training, high-intensity intervals, and shorter active sessions rather than heavy machines or traditional gym stations.

Risk: Some trainers or students may expect heavy machines, traditional bodybuilding equipment, or longer gym-style sessions. Biio's positioning should attract trainers aligned with the cube philosophy.

### Capacity Enforcement Risk

Assumption: Six participants plus the trainer is a safe and commercially viable default capacity.

Risk: If capacity is too low, trainer economics may be weak. If capacity is too high, safety, experience quality, and space comfort may suffer.

## Legal and Liability Risks

### Local Compliance Assumption

Assumption: The business has not identified specific local legal validation requirements for launching in Cúcuta, Colombia.

Risk: Legal, insurance, waiver, consumer protection, payment, tax, or liability obligations may still apply and should be confirmed by qualified local counsel before launch.

### Injury Liability

Assumption: Trainer responsibility for student injuries can be stated clearly in the booking contract accepted through the Biio application.

Risk: Injury claims may involve Biio even if the trainer sells the class directly.

Mitigation:

- Trainer booking contract should clearly state trainer responsibility.
- Student waiver/acceptance, if used, is handled directly between trainer and student during MVP.
- Biio's current insurance position is facility/location insurance only.
- Biio is not responsible for harm to people the trainer brings into the premises or for the trainer's own physical harm, subject to legal validation.
- Legal validation is required before launch.

### Payment and Refund Responsibility

Assumption: Student payment is a direct trainer transaction.

Risk: Students may still expect Biio to resolve refunds because the class was discovered through Biio.

Current mitigation:

- The app should clearly show that student class payment is made directly to the trainer.
- Student refund requests are handled directly with the trainer in MVP.
- Biio may intervene only when the situation becomes a conduct, safety, repeated-quality, or platform trust issue.

## Product Risks

### Marketplace Cold Start

Assumption: Student demand follows trainer supply.

Risk: Empty class inventory or unreliable confirmation can make students abandon the platform.

### Overbuilding Risk

Assumption: A full software platform is needed immediately.

Risk: Too much software may be built before pricing, demand, and operations are validated.

## Technical Risks

### State Complexity

Assumption: Booking and payment flows are simple.

Risk: Real-world states around bookings, payment proofs, cancellations, disputes, and confirmations require careful design.

### Payment Architecture Risk

Assumption: Biio can avoid handling student payments.

Risk: Future automated payments may require a different architecture, marketplace payment provider, KYC, refunds, disputes, and compliance.

The initial architecture should avoid hard-coding assumptions that prevent future student payment automation.

## Highest-Priority Assumptions to Validate

1. Independent personal trainers and functional training coaches will repeatedly rent cubes at profitable prices.
2. These trainers can attract enough students to make renting worthwhile.
3. Students will tolerate transfer-based payment during MVP.
4. Manual trainer validation will not create unacceptable delays.
5. Cube operations can run with limited staff.
6. Biio's instructor vetting process is strong enough to protect service quality and student trust.
7. Biio can launch a new cube every three months without degrading operations or overextending capital.
8. Biio can preserve consistent quality if the model later includes partner or franchise cubes after multi-city expansion.
9. Demand, pricing, and operations remain viable across different neighborhoods, not only the first launch location.
10. The flexible, no-heavy-machine cube concept is attractive enough to trainers and students in Cúcuta.
11. Different cube categories can be introduced without making the MVP confusing or operationally heavy.
12. Six participants plus trainer is the right default capacity for the first cube concept.
13. A monthly complimentary non-member session increases trainer activation without attracting mostly non-converting users.
14. Account flags, booking restrictions, bans, and reviews are enough to manage trainer quality during MVP.
15. The 48h/24h trainer cancellation policy protects utilization without blocking trainer adoption.
