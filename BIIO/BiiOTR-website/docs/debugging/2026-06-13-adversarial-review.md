# Adversarial Implementation Review — BiiO MVP

**Date:** 2026-06-13
**Reviewer:** Claude (Opus 4.8)
**Method:** Re-read the actual code (not prior recollection) against the PRD, the Wompi integration plan, the grill decisions, and the prototype spec. Analysis only — no code was changed.

---

The headline: the implementation faithfully covers the PRD's *feature surface*, but it has **two real concurrency/correctness bugs in the money path**, a **capacity-exhaustion DoS vector**, and **one genuine PRD scope miss** (the review email). None of these showed up in the happy-path browser run because they only bite under concurrency, abuse, or specific event orderings.

## ✅ What's included (and verified against PRD stories 1–41)

| Area | Status |
|---|---|
| Trainer registration, doc upload, onboarding status (1–4) | Done |
| Tiered calendar, price preview, tier-spanning total (5, 11) | Done — verified visually, festivo→Prime auto-detected |
| Booking limits 2h/4h/12h/5-day, Sunday closed (6, 7) | Done, unit-tested (27 domain tests) |
| Wompi checkout redirect + 15-min hold + webhook confirm (8, 9, 10) | Done (logic), **not integration-tested against real Wompi** |
| Class creation in booking flow + templates (12–14) | Done |
| Manual enrollment close (15) | Done |
| Live roster with name/phone/amount/status (16) | Done |
| Payout history (17, 18) | Done |
| Cancellation penalty preview 0/50/100% (19, 20) | Done, unit-tested |
| In-platform refund requests (21) | Done (auto-created on cancel) |
| Access code reveal 1h before (22, 40) | Done in UI (caveat below) |
| Private trainer rating (23) | Done |
| Student browse/reserve as guest, name+phone (24–28) | Done — verified visually |
| Review link + 1–5 stars + moderation (29, 30, 41) | **Partial** — link generated, **email not sent** |
| Student refund if trainer cancels (31) | Done (refund queue) |
| Admin: approvals, profile edit, pricing/schedule/festivos/blocks, inspection, payout log, refund queue, review moderation, can_book toggle (32–39, 41) | Done |

Scope discipline is correct: complimentary sessions, conduct state machine, recurring slots, equipment/damage/messy-cube, reset checklist (all in prototype spec 14) are **correctly omitted** per the PRD/Decision 4. Capacity is 5 (PRD), not 6 (old spec). Good.

## ❌ Missing / broken — by severity

**P0 — money-path correctness bugs**

1. **Payout lost-update race.** `supabase/functions/_shared/db.ts:166–176` reads the payout amount then writes `amount + price` — a non-atomic read-modify-write. Two students of the same class whose webhooks land near-simultaneously will each read the same starting balance, and one increment is lost. **The trainer gets underpaid and no error is raised.** Needs an atomic `update … set amount_in_cents = amount_in_cents + x` (via RPC) or a recompute-from-reservations approach.

2. **Webhook save-before-confirm can strand a paid booking.** In the webhook core, `savePayment` runs *before* `confirmRecord`. If `confirmRecord` throws (transient DB error), the function returns 500, Wompi retries — but the retry sees the payment row already exists with the same status → returns `duplicate` → **skips confirmation entirely**. Result: money captured, booking stuck `pending_payment` forever, slot eventually released. Confirmation and payment-row write should be in one transaction, or confirm before marking the payment final.

**P1 — security / abuse**

3. **Capacity-exhaustion DoS.** `create-reservation` is callable by anyone (it must be — students are guests) and creates a `pending_payment` row that holds a spot for 15 min. There's no rate limit, captcha, or per-phone/IP cap. A trivial script can hold every spot in every class on a rolling basis and block all real students. This is the single biggest operational risk and there's no mitigation today.

4. **Open-redirect-ish `redirectBase`.** Both create-* functions take `redirectBase` from the client and embed it verbatim in the Wompi `redirect-url`. It doesn't compromise the payment (amount/reference are server-set), but a crafted link sends the post-payment user to an attacker domain. Pin it to an allowlist of known origins server-side.

5. **Access code readable before the reveal window.** The 1h-before gate is UI-only (`src/pages/trainer/MyBookingsPage.tsx`); RLS lets a trainer `select access_code` from their own booking row at any time. Deployment doc acknowledges this, but it does deviate from spec §13's intent. Acceptable only because of the on-site person.

**P1 — PRD scope miss & robustness**

6. **Review email is not automated.** PRD "Out of Scope" explicitly carves out *"beyond the review email and Wompi receipts"* — i.e. the review email is **in scope**. The implementation generates a link for the trainer to copy/share manually. This is a genuine gap vs. the PRD, not just a nice-to-have.

7. **Admins have no in-app notification surface.** `notifyAdmins` (needs-review payments, cancellations) writes to `notifications`, but `AdminPage` has no notifications tab — those rows are effectively invisible unless an admin happens to load the trainer dashboard. So the `needs_review` and refund alerts the system relies on for manual ops are unsurfaced.

8. **Profile creation is client-side, not a DB trigger.** Registration does `signUp` then a separate client `insert` into `profiles`. If the insert fails, or if Supabase email-confirmation is left on (no session → `auth.uid()` null → RLS blocks the insert), you get an auth user with no profile = broken login. A `handle_new_user` trigger would make this atomic and config-proof.

9. **No reconciliation if a webhook never arrives.** Everything hinges on the webhook. A misconfigured event URL or a missed delivery leaves bookings/reservations stuck `pending` with no sweep job and no admin "force-confirm/refund" action.

10. **Advisory lock from the plan was not implemented.** The plan specified `pg_advisory_xact_lock` around slot selection in create-booking; the code uses an optimistic insert-then-check (`create-booking/index.ts:136–149`). The DB exclusion constraint still prevents double-*confirmation*, but two pending holds for one slot can coexist → both pay → second lands in `needs_review` (manual refund). Functionally safe, operationally annoying.

**P2 — quality / completeness**

11. **WhatsApp support config is never rendered.** `app_config` seeds `whatsapp_support`/`emergency`/`hours`, but the frontend shows only a static footer string — the configured number isn't surfaced on booking/class/access screens as spec §14 wants.
12. **VOIDED/refund-after-APPROVED isn't handled** — a chargeback after confirmation leaves the spot consumed (`already_final` just logs it).
13. **No edge-function/integration tests and no CI** — only the pure domain + webhook core are tested (39 tests). The DB-touching logic (confirm races, RLS) and the build/test run aren't gated on push.
14. **Abandoned holds are never cleaned up** — correct via lazy expiry in queries, but `pending_payment` rows accumulate forever.
15. **Post-approval profile editing is disabled** (form is read-only once approved), though spec §2 expects approved trainers to edit their public profile.

## 🗓️ Recommended 3-week plan (prioritized)

**Week 1 — make the money path trustworthy (P0/P1 security):**
- Fix the payout increment to be atomic (RPC `increment_payout(class_id, cents)` or recompute from confirmed reservations). Add a regression test.
- Wrap webhook payment-write + record-confirm in a single transaction (move both into a Postgres RPC the edge function calls), so retries are truly idempotent and can't strand a paid booking.
- Add basic abuse controls to `create-reservation`: per-phone and per-IP rate limit, and a cap of one active pending hold per phone per class. Shorten the hold to ~10 min if Wompi confirms fast enough.
- Pin `redirectBase` to a server-side allowlist.

**Week 2 — close PRD gaps & ops blind spots:**
- Wire the review email (Supabase + Resend/SendGrid edge function) so `request-review` actually sends — this is the one true PRD miss.
- Add an admin notifications/alerts surface (a tab or header bell) reading `notifications`, plus an admin "force-confirm / mark-refunded" action for `needs_review` rows and a reconciliation view of stale `pending` records.
- Move profile creation to a `handle_new_user` DB trigger; confirm the Supabase email-confirmation setting in the deploy checklist (or document it as a hard requirement with a test).
- Render the `app_config` WhatsApp number on booking/class/access screens.

**Week 3 — harden & prove before go-live:**
- Stand up GitHub Actions: `npm test`, `npm run build`, `deno check`, and `supabase db reset` against a throwaway DB on every push.
- Write integration tests for the confirm-race and hold-expiry scenarios the PRD names (two actors / one slot, DECLINED-after-expiry, duplicate delivery) against a real local DB, not just the mocked core.
- Run the full Wompi **sandbox** end-to-end checklist in `docs/development/deployment.md` (PSE/Nequi/card, abandoned-checkout-still-confirms, tampered amount), then the real $1.000 COP per-method test — this is the only thing that actually validates the integration, which is currently unproven outside fixtures.
- Decide the chargeback/VOIDED-after-confirm policy and implement at least an admin alert for it.
