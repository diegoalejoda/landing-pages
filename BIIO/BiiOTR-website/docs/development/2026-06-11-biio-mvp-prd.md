# PRD — BiiO MVP (Launch Version)

**Date:** 2026-06-11
**Source:** Synthesized from [2026-06-10-mvp-grill-session-decisions.md](./2026-06-10-mvp-grill-session-decisions.md) and the product docs in `docs/business/`.
**Companion:** [2026-06-11-wompi-integration-plan.md](./2026-06-11-wompi-integration-plan.md)
**Timeline:** 3–4 weeks, Daniel + Claude Code full-time. Wompi merchant application submitted day 1 (only external blocker).

---

## Problem Statement

Independent trainers in Cúcuta have no affordable, professional, fully equipped space to run small-group training sessions — their options are expensive gym partnerships, informal outdoor spaces, or clients' homes. Students who want personalized, high-intensity small-group training have no way to discover these trainers or book a spot with confidence that their payment and place are secured.

BiiO owns one equipped training cube and needs the software to rent it to trainers by the hour, let trainers publish classes, and let students pay for spots — launched within a month, operable by two founders plus one on-site person.

## Solution

A Spanish-only responsive web app where:

- **Trainers** register, get vetted and approved by BiiO, book cube hours on a tiered-price calendar paying through Wompi, and publish a class as part of the same booking. They see their roster of paid students and get paid out by BiiO 24h after each class.
- **Students** browse published classes, reserve a spot by paying through Wompi (name + phone captured for the door check), and get in-app confirmation plus a Wompi receipt email.
- **BiiO admin** approves trainers, manages the cube's schedule/pricing, inspects bookings/classes/rosters/payment logs, processes refund requests, and executes payouts — with everything operational (conduct, equipment, cleaning) handled manually outside the software, backed by an always-present on-site person during the first months.

Money flow: all payments (trainer rental + student spots) land in BiiO's Wompi merchant account. BiiO holds student class revenue and pays trainers out manually 24h after the class — which doubles as no-show protection and makes refunds trivial.

## User Stories

### Trainer — registration & onboarding
1. As a trainer, I want to register with my basic contact info, so that I can start the onboarding process.
2. As a trainer, I want to upload my cédula, bank account details, and signed liability terms, so that BiiO can approve me for booking.
3. As a trainer, I want to optionally upload certifications and a profile photo, so that my public profile looks credible.
4. As a trainer, I want to see my onboarding status (pending / approved / rejected), so that I know when I can start booking.

### Trainer — booking
5. As a trainer, I want to see the cube's calendar with available hour slots and their tier prices (Prime $80k / Core $70k / Flow $50k), so that I can choose slots that fit my budget.
6. As a trainer, I want to book 1–2 consecutive hours up to 5 days in advance, so that I can plan my classes.
7. As a trainer, I want the system to stop me from exceeding 4 booked hours in a day or 12 in a week, so that the rules are clear at booking time, not after.
8. As a trainer, I want to pay for my booking through Wompi (PSE/Nequi/card), so that confirmation is instant and I don't wait for manual validation.
9. As a trainer, I want my slot held for 15 minutes while I complete payment, so that nobody books it out from under me mid-checkout.
10. As a trainer, I want my booking automatically confirmed and the slot blocked on the calendar the moment my payment is approved, so that my class time is guaranteed.
11. As a trainer, I want to see the exact total before paying when my booking spans two price tiers, so that there are no surprises.

### Trainer — class creation
12. As a trainer, I want to create my class (title, description, price per spot, capacity ≤ 5) as part of the booking flow, so that booking and publishing are one step.
13. As a trainer, I want my class saved as a template on my profile, so that I can reuse it in later bookings without retyping.
14. As a trainer, I want to pick one of my saved templates when booking, so that repeat classes take seconds to publish.
15. As a trainer, I want to close enrollment manually, so that I can cap a class below capacity if I choose.

### Trainer — roster & payments
16. As a trainer, I want to see the live roster of paid students (name, phone, amount, payment status) for each class, so that I or the on-site person can check people at the door.
17. As a trainer, I want to be paid my class revenue 24 hours after the class takes place, so that I have a predictable payout.
18. As a trainer, I want to see a history of my payouts, so that I can reconcile my income.

### Trainer — cancellation
19. As a trainer, I want to cancel a booking for free on the same day I made it, so that I can fix mistakes without penalty.
20. As a trainer, I want to see the penalty (50%, or 100% if more than 3 students have paid) before confirming a cancellation, so that I'm never surprised.
21. As a trainer, I want to submit a refund request to BiiO in the platform with the payment details and the cancelled class, so that my students get their money back without me handling it.

### Trainer — access & reviews
22. As a trainer, I want my smart-lock access code revealed in the app 1 hour before my class, so that I can open the cube without asking anyone.
23. As a trainer, I want to see my 5-star rating in my profile, so that I know how students rate me (rating is not shown to students).

### Student
24. As a student, I want to browse published classes with date, time, trainer, price, and remaining spots, so that I can pick one.
25. As a student, I want to enter my full name and phone before paying, so that the trainer can verify me at the door.
26. As a student, I want to pay for my spot through Wompi, so that my reservation is confirmed instantly without uploading receipts.
27. As a student, I want my spot held for 15 minutes while I pay, so that the class doesn't fill while I'm mid-checkout.
28. As a student, I want an in-app confirmation and a payment receipt email, so that I have proof of my reservation.
29. As a student, I want to optionally leave my email at the end of class, so that I receive a review link.
30. As a student, I want to rate the trainer 1–5 stars via the emailed review link, so that I can give feedback after attending.
31. As a student, I want to be refunded by BiiO if the trainer cancels, so that I don't have to chase the trainer for my money.

### Admin
32. As an admin, I want to review trainer applications with their uploaded documents and approve or reject them, so that only vetted trainers can book.
33. As an admin, I want to create/edit the trainer's public profile during approval, so that profiles meet BiiO's quality bar.
34. As an admin, I want to manage the cube's schedule, tier rates, tier hour assignments, and the Colombian holiday table, so that pricing and availability stay correct.
35. As an admin, I want to block Sundays and arbitrary slots (maintenance), so that the calendar reflects reality.
36. As an admin, I want inspection views over bookings, classes, rosters, and payment logs, so that I can answer any operational question.
37. As an admin, I want a payout log showing which trainers are owed what and when (class + 24h), so that I can execute transfers on time and mark them done.
38. As an admin, I want to see and process refund requests, so that students of cancelled classes get refunded via the Wompi dashboard.
39. As an admin, I want to toggle a trainer's `can_book` flag, so that conduct decisions (tracked in my spreadsheet) take effect in the app.
40. As an admin, I want to paste the smart-lock code into a booking record, so that the app can reveal it to the trainer on schedule.
41. As an admin, I want to moderate review comments before any future publication, so that the rating pipeline is clean from day one.

## Implementation Decisions

**Architecture**
- Supabase Pro ($25/mo): Postgres, auth, file storage (onboarding docs), row-level security, daily backups. Cloudflare Pages (free) hosts the existing Vite + React + TypeScript frontend, migrated from localStorage to Supabase. Total fixed cost ~$26/mo.
- Spanish-only UI. In-app notifications only (plus Wompi's own receipt emails and the post-class review email).
- Database modeled for multiple cubes/locations from day one; MVP launches with one cube.

**Payments (see Wompi integration plan for full detail)**
- Wompi Web Checkout (hosted redirect) for both flows — no card data touches our servers.
- Webhook (`transaction.updated`, signature-verified, idempotent) is the single source of truth for payment status; the redirect page only displays status.
- All money lands in BiiO's merchant account. Trainer payouts executed manually 24h after class; admin payout log tracks them. Refunds executed manually via Wompi dashboard, driven by in-platform refund requests.
- BiiO logo uploaded to Wompi dashboard → branded checkout; receipt emails are Wompi-sent (semi-branded).
- ⚠️ Accountant must confirm tax treatment of pass-through student funds.

**Booking engine**
- Tiered hourly pricing: Prime (6–7am, 6–7pm, festivos) $80.000; Core (8am–5pm, Saturdays) $70.000; Flow (8–9pm) $50.000. Static Colombian festivos table for 2026. Operating hours 6am–10pm, closed Sundays.
- Limits enforced at booking time: ≤2h per booking, ≤4h/day, ≤12h/week per trainer, ≤5 days in advance.
- 15-minute soft hold on slots/spots during checkout; expires and releases if payment doesn't approve.
- Cancellation: free same calendar day the booking was made; 50% penalty afterwards; 100% if >3 students have paid. App computes and records penalties; money movement is manual.

**Classes & reservations**
- Class creation is a step inside the booking flow; classes are linked 1:1 to a confirmed booking. Class definitions persist as reusable templates on the trainer profile.
- Capacity cap: 5 paying students. Reservation requires full name + phone before checkout. Roster view shows paid students per class.
- Enrollment closes at capacity or manually by the trainer.

**Access codes**
- Admin pastes the lock code (created in the lock vendor's app) into the booking. App reveals it to the trainer only, starting 1 hour before class. No lock API integration.

**Reviews**
- Email captured optionally at end of class → review link sent → 1–5 star rating stored. Rating average shown only in the trainer's own profile view, never to students. Comments held for admin moderation.

**Trainer accounts**
- Onboarding docs: cédula, bank details, accepted liability terms (required); certifications, RUT, photo (optional).
- Single `can_book` boolean controls booking access; the full conduct state machine lives in an admin spreadsheet for now.

## Testing Decisions

- Test external behavior at the highest seams: the booking rules engine (limits, tier pricing, penalty calculation) and the webhook handler (signature, idempotency, amount validation, status transitions, hold release) are the two highest-value test targets — both are pure logic with clear inputs/outputs.
- Booking engine tests: price calculation across tier boundaries, festivo detection, Sunday/operating-hours rejection, daily/weekly limit enforcement, advance-window enforcement, hold expiry races (two actors, one slot).
- Webhook tests: duplicate delivery, out-of-order events, tampered amounts, DECLINED after hold expiry.
- Cancellation tests: same-day-free boundary (booking made 23:59 vs 00:01), 50% vs 100% threshold at exactly 3 vs 4 paid students.
- UI flows verified manually against the Wompi sandbox; production go-live includes one real low-value transaction per payment method.
- Prior art: the existing prototype encodes the flows with synthetic data — reuse its scenarios as test fixtures.

## Out of Scope

- Native mobile apps; email/SMS/push/WhatsApp automated notifications (beyond the review email and Wompi receipts)
- Wompi refund API and Wompi "Pagos a Terceros" payment splitting (refunds and payouts are manual)
- Smart-lock API integration (codes managed manually in the vendor app)
- In-app conduct tracking (flags, strikes, account states beyond `can_book`), recurring slot requests, equipment requests/damage reports, reset checklists, messy-cube strikes — all manual, justified by launch volume + permanent on-site person (see decisions log, Decision 4)
- Peak-pricing changes, dynamic pricing, trainer memberships/complimentary-session logic (pricing per tarifas flyer only)
- Student-visible ratings, public reviews, trainer CRM, performance tracking, community features, franchise workflows
- Multiple cubes UI (data model supports it; UI assumes one cube)

## Further Notes

- **Critical path:** Wompi merchant approval. Submit the application before writing any code. Develop against sandbox keys throughout.
- **Day-1 parallel actions:** Wompi application; lawyer review of liability terms; accountant confirmation on pass-through funds.
- **First post-launch milestones (in rough order):** Wompi refund API, fully BiiO-branded confirmation emails via webhook, conduct tracking in-app, peak-pricing adjustments from real utilization data, Pagos a Terceros for automatic payouts.
- The original business docs' "6 participants + trainer" capacity and the monthly complimentary session are superseded by this PRD (5 students; no complimentary-session logic in software).
