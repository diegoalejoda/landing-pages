# Biio MVP — Grill Session Decisions

**Date:** 2026-06-10
**Goal:** Define the minimum version of Biio launchable in 3 weeks.
**Status:** In progress — decisions are appended as the session continues.

---

## Decision 1: Backend Architecture

**Question:** Starting from zero server-side — what architecture minimizes maintenance and guarantees backups?

**Decision:** Supabase (Pro tier) + Cloudflare Pages.

- Keep the existing Vite + React + TypeScript prototype frontend; replace localStorage with Supabase.
- **Supabase Pro ($25/mo):** Postgres, auth, file storage (payment proofs, onboarding docs), row-level security, daily automated backups with 7-day retention. No servers to maintain.
- **Cloudflare Pages (free):** frontend hosting, commercial use allowed on free tier.
- **Rejected:** Firebase (domain is relational — bookings, classes, rosters, conduct states); VPS (cheaper but violates minimum-maintenance requirement — self-managed backups/patching/uptime).

**Fixed costs (minimum version):**

| Item | Cost |
|---|---|
| Supabase Pro | $25/mo |
| Cloudflare Pages | $0 |
| Domain | ~$15/yr |
| Wompi | ~1–2.65% + IVA per transaction (verify current rates) |
| **Total fixed** | **~$26/mo** |

One-time: smart-lock hardware if not yet owned (~$80–300 for a TTLock-compatible lock).

---

## Decision 2: Smart-Lock Access Codes

**Question:** How does the lock code get into the system — API integration or manual?

**Decision:** Manual (Option A).

- Admin sets/rotates time-bound PINs from the lock vendor's own app and pastes the code into the booking record.
- The Biio app's only job is **revealing** the code to the trainer 1 hour before class, per the spec's release-timing rules.
- TTLock/Igloohome API integration deferred (~3–5 days of work saved during the launch window).

**Key context from this answer:** For the first months there will **always be a person on site** to assist with problems. This is a scope-cutting lever — operational edge cases (lock issues, disputes, equipment) have a human fallback. The software handles record-keeping, not every edge case.

---

## Decision 3: Trainer Payments — SUPERSEDED by Decision 5

~~Launch with manual transfer + proof.~~ **Reversed on 2026-06-11:** Daniel decided full Wompi API integration at launch, for both trainer and student payments. See Decision 5 and [2026-06-11-wompi-integration-plan.md](./2026-06-11-wompi-integration-plan.md).

What survives from this decision: **start the Wompi merchant application immediately** — approval is outside our control and is now on the launch critical path.

---

## Decision 4: MVP Feature List (approved 2026-06-11, with modifications)

**Build in software:**
1. Trainer registration + onboarding doc upload
2. Admin trainer approval + profile creation
3. Cube schedule + trainer booking — **paid via full Wompi API integration** (not proof upload)
4. Automatic booking confirmation: Wompi payment approved → calendar slot blocked (no manual admin confirmation step)
5. Class creation **as part of the booking flow** + reusable **class templates** attached to the trainer profile
6. Student reservation — **paid via Wompi** (no manual receipt upload). Payment record with **name + phone** linked to profile and class, checkable by trainer or on-site person. Student gets in-app confirmation + Wompi receipt email (semi-branded: BiiO logo/name on a Wompi-sent email — investigated, see Wompi plan)
7. Reviews: post-class **review link sent by email** to students who give their email at the end of class. 5-star rating **visible to the trainer in their profile only — NOT visible to students when booking**. Moderation tied to the rating
8. Admin views: bookings, classes, rosters, payment logs

**Kept manual — and why** (low volume at launch + a person always on site for the first months + founders on WhatsApp make software unnecessary until volume hurts, likely after cube #2):

| Feature | Manual mechanism | Why manual is enough |
|---|---|---|
| Conduct tracking (flags, strikes, account states) | Admin spreadsheet; app keeps a single `can_book` boolean | A handful of trainers at launch; a spreadsheet handles the full state machine with zero dev cost |
| Recurring slot requests | WhatsApp | Rare event at one-cube volume; needs human judgment anyway |
| Equipment requests + damage reports | On-site person + WhatsApp | The on-site person sees the damage; an in-app form would just duplicate their eyes |
| Post-session reset checklist | Laminated sheet in the cube | Physical context beats an app screen; nothing to track digitally yet |
| Messy-cube strikes | Admin spreadsheet | Tied to conduct tracking above |
| Cancellation refunds / penalties (money movement) | Admin executes refunds via Wompi dashboard; app records the cancellation + computes the penalty | Refund API integration is post-MVP; volume is a few per week at most |

---

## Decision 5: Booking Rules & Wompi at Launch

Full Wompi Web Checkout integration for both flows at launch. Detailed step-by-step plan: [2026-06-11-wompi-integration-plan.md](./2026-06-11-wompi-integration-plan.md) (~4.5–5.5 extra dev days; merchant approval starts now, in parallel).

**Booking rules (trainer cube rental) — clarified 2026-06-11:**
- Payment approved (webhook) → slot **blocked in the calendar** automatically
- Max **2 hours per booking**
- Max **4 hours total per trainer per day** (across different classes)
- Max **12 hours per trainer per week**
- Bookings no more than **5 days in advance**
- Cancellation: **free only on the same day the booking was made** (grace period); **50% of the booking** if cancelled on any later day before the class
- If the trainer cancels a class where **more than 3 students have already paid**: **100% of the booking cost** is forfeited (overrides the 50% rule)
- **Refund request flow (new in-app feature):** when a trainer cancels, student refunds are processed by submitting a **refund request to BiiO inside the platform**, with the payment details and the cancelled class attached. BiiO executes the refund (via Wompi dashboard in MVP)

**Student payment rules:**
- Name + phone collected in our form before checkout → payment roster per class for trainer/on-site check
- Email optional at reservation; collected at end of class for the review link

---

## Decision 6: Student Money Flow — BiiO Collects, Manual Payouts

**Question:** Whose account receives student class payments now that they go through Wompi?

**Decision:** Option A — all student payments land in BiiO's Wompi merchant account; BiiO pays each trainer their class revenue **24 hours after the class takes place**.

- Payout delay doubles as no-show protection for students.
- Refunds are trivial: BiiO holds the funds (matches the in-platform refund-request flow in Decision 5).
- Build cost: an admin **payout log view** reusing the stored payment data. Payout transfers executed manually (Bancolombia/Nequi) at launch volume.
- Sets up the future platform-fee revenue stream (BiiO takes no cut in MVP).
- **New onboarding requirement:** trainer bank account details must be collected during onboarding for payouts.
- ⚠️ **Action item:** confirm tax/accounting treatment of pass-through funds with the accountant — money in BiiO's account that is not BiiO revenue.
- Rejected: Wompi "Pagos a Terceros" split payments — requires per-trainer recipient onboarding with Wompi + API complexity; explicitly out of MVP scope. Revisit post-launch.

---

## Decision 7: Trainer Onboarding Document Set

Required for approval:
1. **Cédula** (national ID) — identity verification
2. **Bank account details** (bank, account type, number, holder name) — for payouts
3. **Signed liability terms** — accepted-terms checkbox minimum, ideally signed PDF upload (⚠️ action item: verify enforceability with lawyer in Colombia)

Optional (not blocking approval):
4. **Training certification(s)** — shown on profile if provided
5. **RUT** — only if the accountant requires it for payouts
6. **Profile photo** — for the public profile (admin creates the profile per the original spec)

---

## Decision 8: Cube Pricing — Variable, Three Tiers (per official tarifas flyer)

| Tier | Hours | Rate (COP/hora) |
|---|---|---|
| **Prime** | 6am–7am, 6pm–7pm, and all holiday (*festivo*) hours | $80.000 |
| **Core** | 8am–5pm, and all Saturday hours | $70.000 |
| **Flow** | 8pm–9pm (flyer said "8AM" — confirmed typo for 8PM) | $50.000 |

- **Operating hours: 6am–10pm** (last bookable hour starts 9pm). **Closed on Sundays** — calendar blocks them entirely.
- Booking price = sum of each hour-slot's tier rate (a 2h booking can span tiers).
- Implementation needs a **static table of Colombian festivos 2026** for holiday detection.
- Admin can edit tier rates and tier hour assignments.

**Capacity correction:** real capacity is **5 students + trainer** (flyer is current; original docs' "6 participants" is outdated). App capacity cap = 5 paying students per class.

---

## Decision 9: Development Capacity & Honest Timeline

**Decision:** Daniel + Claude Code, full-time (Option A).

Scope totals ~22–23 focused dev days. Honest estimate: **3–4 weeks**, with these conditions:
- Wompi merchant application submitted on day 1 (parallel track — the only external blocker)
- Development against Wompi sandbox from day 1; production keys swapped at go-live
- No scope additions during the build

---

## Session Status: COMPLETE (2026-06-11)

All decisions resolved. Next artifact: PRD synthesized from this log → see `2026-06-11-biio-mvp-prd.md`.

---

## Open Items / Next Questions

- [x] Wompi integration details document — done: [2026-06-11-wompi-integration-plan.md](./2026-06-11-wompi-integration-plan.md)
- [ ] Clarify the three ⚠️ booking-rule ambiguities in Decision 5
- [ ] Remaining grill questions: onboarding doc set, timeline re-check with Wompi scope added, launch checklist
- [ ] PRD synthesis once grilling is complete
