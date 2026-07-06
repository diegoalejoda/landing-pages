# Wompi Integration Plan — BiiO MVP

**Date:** 2026-06-11
**Scope:** Full Wompi API integration at launch, for both payment flows:

1. **Trainer → BiiO**: cube rental payment (booking confirmation)
2. **Student → BiiO/Trainer**: class spot payment (reservation confirmation)

> ⚠️ **Critical-path warning:** Wompi merchant approval is a business process outside our control (days to weeks). It must start **immediately, today**, in parallel with development. Development proceeds against the Wompi **sandbox** environment, which is available as soon as the account is created — go-live only needs the approved production keys.

---

## Phase 0 — Business Setup (start immediately, runs in parallel)

| Step | Owner | Notes |
|---|---|---|
| 0.1 Create Wompi account at wompi.co | Daniel | Needs company legal info |
| 0.2 Submit merchant verification docs | Daniel | RUT, cámara de comercio, legal rep ID, company bank account (Bancolombia recommended — Wompi is Bancolombia's gateway, settlements are faster) |
| 0.3 Upload BiiO logo in dashboard → "Información del comercio / Branding" | Daniel | PNG with transparent background. Appears on the checkout screen and receipt emails |
| 0.4 Confirm enabled payment methods | Daniel | PSE, Nequi, cards, Botón Bancolombia |
| 0.5 Verify current fee schedule | Daniel | Fees change; confirm % + fixed + IVA per method before pricing classes |
| 0.6 Obtain sandbox keys (public/private + events secret) | Dev | Available immediately, before approval completes |
| 0.7 Obtain production keys + set production webhook URL | Dev | Only after merchant approval |

---

## Phase 1 — Integration Architecture

**Chosen approach: Wompi Web Checkout (hosted redirect)** rather than raw card API.

Why:
- No card data ever touches our servers → no PCI burden.
- All payment methods (PSE, Nequi, cards, Botón Bancolombia) come for free in one screen.
- BiiO logo shown on checkout (configured in dashboard, Phase 0.3).
- Fastest to implement: build the checkout URL with signed parameters, redirect, wait for webhook.

**Components:**

```
React app ──► creates booking/reservation (status: pending_payment) via Supabase
          ──► redirects to Wompi Web Checkout (reference = our record ID)
Wompi     ──► customer pays (PSE / Nequi / card)
          ──► POST webhook "transaction.updated" → Supabase Edge Function
Edge Fn   ──► verifies event signature (events secret)
          ──► idempotency check (transaction ID already processed?)
          ──► amount + currency match the record?
          ──► updates record: pending_payment → confirmed
          ──► blocks the calendar slot (trainer flow) / decrements capacity (student flow)
React app ──► customer lands back on redirect-url → polls record status → shows confirmation
```

**Key rule: the webhook is the source of truth, never the redirect.** A user can close the browser after paying; the webhook still arrives. The redirect page only *displays* status, it never *sets* it.

---

## Phase 2 — Data Model Additions (Supabase)

```
payments
  id                uuid PK
  wompi_transaction_id  text UNIQUE   -- idempotency key
  reference         text              -- our booking/reservation ID
  type              enum: cube_rental | class_spot
  amount_in_cents   bigint
  currency          text DEFAULT 'COP'
  status            enum: PENDING | APPROVED | DECLINED | VOIDED | ERROR
  payment_method    text              -- PSE, NEQUI, CARD, BANCOLOMBIA_TRANSFER
  payer_full_name   text              -- from Wompi customer-data + our form
  payer_phone       text              -- collected in our form pre-checkout (required)
  payer_email       text
  raw_event         jsonb             -- full webhook payload, audit trail
  created_at / updated_at
```

- `payer_full_name` + `payer_phone` are **required in our reservation form before redirecting to checkout** — this is what produces the per-class payment roster the trainer and on-site person check at the door.
- Payment rows are linked to the student profile and the class → admin payment-log view and trainer roster view both read from here.

---

## Phase 3 — Trainer Booking Flow (cube rental)

1. Trainer selects cube, date, time slot(s) — validation enforces the booking rules (max duration, daily/weekly caps, advance window — see decisions doc).
2. Booking record created: `pending_payment`. Slot is **soft-held for 15 minutes** (configurable) so two trainers can't pay for the same slot; expires if no approved payment.
3. Redirect to Web Checkout. `reference = booking.id`, amount = computed rental price, signed integrity hash.
4. Webhook arrives → signature verified → `APPROVED` → booking `confirmed` → **slot hard-blocked in the calendar**.
5. `DECLINED`/`ERROR`/expired hold → slot released.
6. Class record is created **as part of the same booking flow** (title, description, price, capacity ≤ 6) — saved also as a **class template** on the trainer profile for reuse in later bookings.

**Cancellations (trainer):** handled by admin manually in MVP (refund via Wompi dashboard — no refund API code at launch). The app records the cancellation + computes the penalty per policy; money movement is manual.

## Phase 4 — Student Reservation Flow (class spot)

1. Student picks a published class → form collects **full name + phone** (+ email optional, used for review link later).
2. Reservation record `pending_payment`, capacity spot soft-held 15 min.
3. Redirect to Web Checkout, `reference = reservation.id`.
4. Webhook `APPROVED` → reservation `confirmed`, capacity decremented, payment row visible in trainer's class roster (name + phone + amount + status).
5. Student receives: in-app confirmed status + **Wompi receipt email** (sent by Wompi, shows BiiO merchant name/logo — semi-branded; fully BiiO-branded emails deferred post-MVP).
6. Class closes at capacity or when trainer closes it manually.

---

## Phase 5 — Webhook Endpoint (Supabase Edge Function)

Checklist:
- [ ] Verify `X-Event-Checksum` signature using the **events secret** (separate secret per environment)
- [ ] Idempotency: ignore if `wompi_transaction_id` already processed
- [ ] Validate amount + currency against the referenced record (prevents tampered-amount payments)
- [ ] Handle out-of-order events (only move status forward)
- [ ] Return 200 quickly; do side effects after persisting
- [ ] Separate sandbox and production webhook URLs (Wompi requires distinct event URLs per environment)

## Phase 6 — Testing & Go-Live

- [ ] Sandbox: test PSE (test bank), test cards (approved/declined), Nequi sandbox numbers
- [ ] Test the soft-hold expiry race (two users, same slot/spot)
- [ ] Test webhook retry/duplicate delivery (idempotency)
- [ ] Test abandoned checkout (user closes browser after paying) → webhook still confirms
- [ ] Swap to production keys, register production webhook URL, real $1.000 COP end-to-end test on each payment method
- [ ] Verify receipt email arrives with BiiO logo/name

---

## Effort & Timeline Impact

| Item | Estimate |
|---|---|
| Web Checkout redirect + signed params (both flows) | 1–1.5 days |
| Webhook Edge Function + payments table + idempotency | 1.5–2 days |
| Soft-hold logic + slot blocking + capacity decrement | 1 day |
| Sandbox testing + go-live checklist | 1 day |
| **Total** | **~4.5–5.5 dev days** |

This is *additional* scope vs. the manual-transfer plan. It fits in 3 weeks **only if merchant approval doesn't block go-live** — hence Phase 0 starts today.

## Receipt Branding — Investigation Result

- Wompi checkout displays a **custom merchant logo** (uploaded in dashboard) — recommended by Wompi itself for customer trust.
- Both customer and merchant receive a **payment receipt email from Wompi** with sale details; it carries the merchant identity but is sent by Wompi (semi-branded, not white-label).
- Fully BiiO-branded confirmations = send our own email from the webhook (post-MVP; MVP is in-app notifications only).

Sources: [Wompi — custom logo](https://soporte.wompi.co/hc/es-419/articles/360020960593--Puedo-subir-un-logo-personalizado), [Wompi — checkout/widget design](https://soporte.wompi.co/hc/es-419/articles/360046965193-Cambiar-dise%C3%B1o-establecido-del-Web-Checkout-o-Widget), [Wompi Docs — Widget & Web Checkout](https://docs.wompi.co/en/docs/colombia/widget-checkout-web/), [Wompi Docs — Events](https://docs.wompi.co/en/docs/colombia/eventos/), [Wompi Docs — Transactions](https://docs.wompi.co/en/docs/colombia/transacciones/)
