# Open Questions

This file is the central backlog of questions to answer before detailed product planning or implementation.

## Launch Market

1. What country and city will Biio launch in first?
   - Answer: Biio will launch the MVP in **Cúcuta, Colombia**.
2. What local payment methods are common for trainers and students?
   - Answer: For payments owed to Biio, the selected MVP direction is **Wompi with PSE as the primary method**, with Nequi, Bancolombia transfer button, and cards as possible secondary options. For student-to-trainer class payments, the student transfers directly to the trainer and uploads proof in the app.
3. Are there local regulations for fitness spaces, trainers, waivers, or insurance?
   - Current answer: The business has not identified specific local legal validation requirements at this stage. This remains a pre-launch professional validation item, not a software assumption.

## Cube Supply

4. How many cubes will exist at launch?
   - Answer: Biio will launch the MVP with **one cube**.
5. Are cubes owned, leased, or operated through partners?
   - Answer: Initial cubes will be **owned by Biio**. Franchise is only a future concept and should not be fleshed out until Biio expands beyond one city.
6. Are all cubes in one location or multiple locations?
   - Answer: Future cubes may be in **different locations and neighborhoods**. The first MVP starts with one cube in Cúcuta, but the software should support multi-location expansion from the beginning.
7. What equipment exists in each cube?
   - Answer: The first cube should include free weights, functional training equipment, mats, mirrors, sound system, air conditioning, lockers, shower/bathroom access, elastic bands, and rubber resistance equipment. It should not include heavy weight machines or large fixed equipment.
8. Are there different cube categories?
   - Answer: Yes. Biio will support different cube categories/types with different equipment and pricing.
9. What is the maximum safe capacity per cube?
   - Answer: The default maximum safe capacity is **six participants plus the trainer**. Trainers may set a lower enrollment limit per class but cannot exceed the cube/category maximum.

## Trainer Model

10. Who is the ideal first trainer segment?
    - Answer: Independent personal trainers and functional training coaches.
11. Must trainers be certified?
    - Answer: Formal certification is not mandatory. Institutional records are not mandatory either because Biio will not perform automatic validation against institutions in the MVP. However, uploading documentation during onboarding is mandatory.
12. Will trainers be approved manually by Biio?
    - Answer: Yes. Trainers will be personally vetted by Biio before they can book cubes. The onboarding flow must require trainers to upload files to support review.
13. Is trainer membership mandatory from day one?
    - Answer: Membership is not required for one complimentary session per month. A non-member trainer may book one complimentary session monthly, but still pays the cube rental time, usually one hour. Documentation and membership become required for booking beyond the allowed non-member monthly limit.
14. What happens if a trainer behaves poorly or repeatedly cancels?
    - Answer: Biio can flag the trainer account, restrict the trainer from making multiple bookings, and ban the account for severe faults. Fault levels and example expulsion reasons are documented in `13-trainer-conduct-and-reviews.md`.

## Student Model

15. Is student registration mandatory before viewing classes or only before booking?
16. What information must the student profile collect?
17. Should students be able to review trainers/classes in the MVP?
    - Answer: Yes. Students should be able to rate trainers and leave comments after attending classes.
18. What level of trainer contact information should be public?

## Payments

19. Does Biio want to avoid touching student payments permanently or only during MVP?
    - Current answer: Biio will avoid collecting student-to-trainer class payments during MVP. It remains open whether this is permanent or only temporary.
20. How does the trainer pay Biio for cube rental during MVP?
    - Answer: The trainer pays Biio through the company-side payment method, recommended as Wompi/PSE, settled to Biio's company bank account.
21. How does the student pay the trainer during MVP?
    - Answer: The student transfers directly to the trainer using the trainer's payment details.
22. What proof of payment is acceptable?
    - Current answer: The student uploads the receipt or screenshot of the transfer in the application.
23. What happens if payment proof is incorrect?
    - Answer: Payment processing is the trainer's responsibility during MVP. Once the student uploads any supported payment-proof file, the spot is covered from the maximum headcount defined by the trainer. The trainer handles incorrect proof or payment issues directly.
24. Who handles student refunds?
    - Answer: Student refunds are handled directly between student and trainer during MVP. The student has access to trainer contact/payment information and contacts the trainer directly. Biio is not the normal intermediary because Biio does not collect student class payments.

## Booking Rules

25. What is the minimum booking duration?
    - Answer: Minimum booking duration is 1 hour.
26. What buffer time is needed between bookings?
    - Answer: No separate fixed buffer in MVP. Buffer/reset is handled through the 45-minute class recommendation within a 1-hour booking.
27. Can trainers book recurring slots?
    - Answer: Recurring slots must be requested during booking and reviewed/approved by Biio.
28. Can trainers cancel cube bookings?
    - Answer: Yes. If cancelled at least 48 hours before the class/session, the trainer may receive a refund or rebook into a slot with the same hourly price or a lower hourly price. If cancelled 24 hours before the class/session, Biio refunds 50% to the trainer, keeps 50% as penalty, and applies a profile penalty signal.
29. What are the cancellation deadlines and fees?
    - Current answer: 48h before allows refund or rebooking. 24h before refunds 50% to the trainer, Biio keeps 50% as penalty, and a profile penalty is applied. Under 24h receives no reimbursement for the booked hour, but the trainer may request a discount on a future booking.
30. Can a trainer close class enrollment before it is full?

## Operations

31. How do trainers enter the cube?
    - Answer: Primary access is through a smart lock with code. Staff can attend on site if necessary.
32. How do students enter the facility?
    - Answer: Students do not receive the smart-lock code. Access is trainer-led unless staff assists on site.
33. Who cleans or resets the cube?
    - Answer: Trainer resets equipment after the session. Staff handles cleaning twice per day. Cleaning is included in membership. The app provides a post-session checklist/instructions. Penalty may apply if the cube is left messy.
34. What happens if equipment is damaged?
    - Answer: Biio inspects damage case by case. The trainer can be charged if Biio determines the trainer is responsible.
35. Are trainers allowed to bring their own equipment?
    - Answer: Trainers may only use Biio-provided equipment by default. Additional equipment can be requested from Biio.
36. What support channels exist during class hours?
    - Answer: WhatsApp.

## Legal and Safety

37. Who is responsible for injuries?
    - Answer: The trainer is responsible for student injuries during class as indicated in the trainer contract accepted when booking the premises through the Biio application. This still requires legal validation before launch.
38. Are waivers required?
    - Current answer: Any waiver/acceptance with students is handled directly between trainer and student during MVP, aligned with their direct communication and payment relationship. Biio's required contract is with the trainer.
39. Does Biio require trainer insurance?
    - Answer: Not in the current MVP assumption.
40. Does Biio provide facility insurance?
    - Answer: Biio's current position is facility/location insurance only. Biio is not responsible for harm to people the trainer brings into the premises or for the trainer's own physical harm, subject to legal validation.
41. What emergency process exists?
    - Answer: Emergency contact is available through WhatsApp in the app. During MVP, it is operated by Biio employees/founders.

## Software

42. Should the first version be responsive web, mobile app, or both?
    - Answer: Responsive web app first, designed so it can be ported to mobile later.
43. Does Biio need an admin dashboard from day one?
    - Answer: The MVP should focus on trainer and student experiences, but it must include a Biio administrative role and architecture. Biio needs to manage/inspect trainer and user profiles, usage, classes, trainer-user relationships, bookings, and payment confirmation logs per booking.
44. What notifications are required: email, WhatsApp, SMS, push?
    - Answer: MVP notifications should be in-app only. Users may link a WhatsApp number for contact/support purposes.
45. Should the platform support Spanish, English, or both?
    - Answer: Spanish only for MVP.
46. What must be tracked for accounting?
    - Answer: Trainer payments to Biio, cube rental payments, membership payments, and Wompi/PSE transaction IDs.

## Growth and Expansion

47. What is the approval process for launching a new cube?
48. What minimum utilization or revenue threshold must one cube hit before opening the next?
    - Answer: 60% total weekly utilization or monthly break-even.
49. Will future cubes be in the same facility, different neighborhoods, partner locations, or new Biio-owned/leased locations?
    - Answer: Future cubes may be in different locations and neighborhoods. Initial cubes are Biio-owned. Franchise is only a future concept and should not be fleshed out until Biio expands beyond one city.
50. What are the minimum standards for a partner or franchise cube?
    - Current answer: Do not flesh out partner/franchise standards yet. Franchise should only be mentioned as a future concept after expansion beyond one city.
51. What economic model will apply to franchise or partner-operated cubes?
    - Current answer: Do not flesh out franchise economics yet. Revisit after Biio expands beyond one city.

## Training Philosophy

52. How should Biio define acceptable training styles inside the cube?
53. Are there any training formats that should be prohibited because they conflict with the no-heavy-machine, mobility-first, resistance-based concept?
54. Should the standard class duration be fixed at 45 minutes, configurable by trainer, or capped at 60 minutes?
    - Answer: Class duration is capped at 60 minutes. 45 minutes is advised so there is enough time to prepare and leave equipment organized for the next session. If more than 45 minutes is required, the trainer is advised to request a 2-hour booking for one session.
55. What are the first cube categories/types?
    - Answer: Functional, Recovery/Mobility, and Strength-Light.
56. What equipment and pricing should each category have?
    - Current answer: Leave for later. Category-specific equipment and pricing are deferred and not required to prototype the MVP.
57. Should any future cube category allow more or fewer than six participants?
    - Answer: No for the initial categories. Functional, Recovery/Mobility, and Strength-Light all keep the same maximum capacity of six participants plus trainer.
58. What exact information should Biio collect to generate the first version of a trainer profile?
    - Answer: Biio should suggest ID document, profile photo, short bio, training experience, social media links, sample class/program, references, bank account details, and emergency contact. Trainers should provide as much as possible to accelerate review and profile creation, but not every suggested item is mandatory.
59. Should trainers be allowed to edit their public profile directly after approval, or should edits require Biio review?
    - Answer: Trainers can edit their public profile after approval.
60. What is the minimum required document set for trainer onboarding if certification is not mandatory?
    - Current answer: The system should require trainer onboarding submission with supporting documentation, but the listed items are suggested rather than individually mandatory. The exact absolute minimum upload/input required to submit remains open.
61. What is the non-member complimentary session allowance?
    - Answer: Non-member trainers may book one complimentary session per month. This should be described as a complimentary session, not as a free booking. Complimentary means no membership is required for that monthly session; the trainer still pays the cube rental time, usually one hour.
62. Should student reviews be public immediately, public after admin moderation, or internal-only during MVP?
    - Answer: Student reviews should be public only after Biio moderation.
63. What rating threshold or incident count should trigger trainer review or account flagging?
    - Answer: Two consecutive approved student reviews below 3.5 should trigger a trainer quality review. Repeated cancellations, repeated payment-validation delays, and equipment damage reports should also trigger trainer quality review.
64. What exact threshold defines repeated cancellations?
    - Answer: Two cancellations in a row within two weeks.
65. What exact threshold defines repeated payment-validation delays?
    - Current answer: Not fully defined. The same repeated-incident structure can be used later if needed, but only cancellation threshold has been explicitly defined.
66. Does the 24h cancellation rule mean Biio refunds 50% to the trainer or Biio retains 50% as the penalty?
    - Answer: Biio refunds 50% to the trainer and keeps the other 50% as the cancellation penalty.
67. What happens if a trainer cancels under 24 hours before class/session?
    - Answer: The booked hour is not reimbursed. The trainer may initiate a request for a discount on a future booking.
68. What must the trainer do for students who already paid directly when the trainer cancels?
    - Answer: The trainer must refund students directly or reschedule the class. If rescheduling, the trainer may initiate a request for a discount on a future Biio booking.
69. Are future-booking discount requests manually reviewed by Biio during MVP, or should any be automatic?
    - Answer: Future-booking discount requests are always manually reviewed by Biio during MVP.
70. When does the trainer receive the smart-lock code, and who receives it?
    - Answer: Only the trainer receives the code. It is provided one hour before the class starts, unique per trainer, becomes valid 5 minutes before the booking start time, and remains valid during the booking time window.
71. Should smart-lock access include any grace period before or after the booking time?
    - Answer: The code should become valid 5 minutes before the booking start time and stop working when the next class/session starts.
72. What happens to code validity if there is no next class/session immediately after the booking?
    - Answer: The code stops working on the next hour.
73. What exact rounding rule should define "next hour" if future bookings do not align cleanly to hourly boundaries?
74. What exact items belong in the trainer post-session reset checklist?
75. What penalty applies if the cube is left messy?
    - Answer: Three messy-cube strikes revoke the trainer's membership.
76. How should Biio document responsibility for equipment damage?
77. What process should Biio use to approve or reject additional equipment requests?
78. Who monitors WhatsApp during class hours?
    - Answer: Biio employees/founders during MVP.
79. What support hours should Biio offer?
    - Answer: WhatsApp support hours are 7:00 AM to 10:00 PM.
