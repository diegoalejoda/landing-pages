# BiiO MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the launchable BiiO MVP per [the PRD](../../development/2026-06-11-biio-mvp-prd.md): a Spanish-only responsive web app where vetted trainers rent the cube via Wompi-paid bookings and publish classes, students reserve spots as guests via Wompi, and BiiO admin operates everything — deployable on Supabase + Cloudflare Pages.

**Architecture:** Vite + React + TypeScript SPA at repo root, talking to Supabase (Postgres + Auth + Storage + RLS). All payment-critical writes go through Supabase Edge Functions (Deno) that share pure-TypeScript domain logic with the frontend: a booking rules engine (tiers, festivos, limits, penalties) and a Wompi webhook core (signature, idempotency, amount validation, status transitions). The Wompi webhook is the single source of truth for payment status; redirect pages only poll and display. Holds expire lazily via query predicates (no cron). Students are guests (no auth) — name + phone captured pre-checkout; trainers and admin authenticate via Supabase Auth.

**Tech Stack:** Vite 7, React 18, TypeScript, react-router-dom, @supabase/supabase-js, Vitest, Supabase CLI (migrations + edge functions), Wompi Web Checkout (hosted redirect), Cloudflare Pages (static hosting + SPA redirects).

**Supersession note:** `docs/business/14-mvp-prototype-functionality-spec.md` describes the old proof-upload prototype. Where it conflicts with the PRD (payment proofs, capacity 6, complimentary sessions, conduct state machine, recurring slots, equipment flows), **the PRD wins** — those features are out of scope.

---

## File Structure

```text
.
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── .env.example                      # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_WOMPI_PUBLIC_KEY, VITE_WOMPI_REDIRECT_BASE
├── .gitignore                        # node_modules, dist, .env*, skills/ (separate repo)
├── public/_redirects                 # Cloudflare Pages SPA fallback: /* /index.html 200
├── src/
│   ├── main.tsx
│   ├── App.tsx                       # Router + layout shell
│   ├── styles.css                    # Design tokens + mobile-first styles, Spanish UI
│   ├── lib/
│   │   ├── supabase.ts               # Client singleton
│   │   ├── format.ts                 # COP currency, date/hour formatting (es-CO)
│   │   └── api.ts                    # Typed wrappers for edge function calls + queries
│   ├── domain/                       # PURE logic — shared with edge functions, no browser/Deno APIs
│   │   ├── types.ts                  # Domain types (Booking, Class, Reservation, Payment…)
│   │   ├── tiers.ts                  # Tier resolution: hour+date → prime|core|flow, price calc
│   │   ├── festivos.ts               # Static Colombian festivos 2026 table + lookup
│   │   ├── bookingRules.ts           # validateBookingRequest: hours, advance, daily/weekly caps, overlap
│   │   ├── cancellation.ts           # computePenalty: same-day free / 50% / 100% (>3 paid)
│   │   └── __tests__/                # Vitest suites for all of the above
│   ├── auth/
│   │   ├── AuthContext.tsx            # Supabase session + profile role
│   │   └── RequireRole.tsx            # Route guard (trainer / admin)
│   ├── components/                    # Shared UI: CalendarGrid, Money, StatusBadge, Modal…
│   └── pages/
│       ├── student/                   # ClassListPage, ClassDetailPage (reserve form), ReservationStatusPage
│       ├── trainer/                   # RegisterPage, OnboardingPage, DashboardPage, BookingWizardPage,
│       │                              #   BookingStatusPage, MyBookingsPage (roster, access code, cancel), PayoutsPage
│       ├── admin/                     # AdminDashboard, TrainerApplicationsPage, SchedulePricingPage,
│       │                              #   InspectionPage (bookings/classes/payments), PayoutLogPage,
│       │                              #   RefundRequestsPage, ReviewsModerationPage
│       └── review/ReviewPage.tsx      # /resena/:token — 1–5 stars + comment
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   ├── 0001_schema.sql            # Tables, enums, indexes, exclusion constraint on bookings
│   │   ├── 0002_rls.sql               # Row-level security policies
│   │   └── 0003_seed.sql              # Cube, tiers, tier schedule, festivos 2026, admin bootstrap note
│   └── functions/
│       ├── _shared/                   # Deno-compatible TS (imported with .ts extensions)
│       │   ├── wompi.ts               # checksum verify (SHA-256), integrity signature build
│       │   ├── webhookCore.ts         # processTransactionEvent(event, deps) — pure, injectable deps
│       │   ├── domain.ts              # re-export of pricing/rules (copied build or direct relative import)
│       │   └── cors.ts
│       ├── wompi-webhook/index.ts     # POST handler: verify → idempotent upsert → confirm/release
│       ├── create-booking/index.ts    # Auth’d trainer: validate rules server-side, insert booking+class hold, return checkout params
│       ├── create-reservation/index.ts# Guest: validate capacity (lazy hold expiry), insert reservation hold, return checkout params
│       ├── cancel-booking/index.ts    # Auth’d trainer: compute penalty, record cancellation + refund requests
│       └── request-review/index.ts    # Creates review token for a reservation email (link returned; email send optional)
├── docs/development/
│   ├── deployment.md                  # NEW — full deploy + go-live runbook (Supabase, Cloudflare, Wompi)
│   └── local-setup.md                 # UPDATED for Supabase-backed app
└── skills/                            # existing, separate repo — gitignored
```

**Shared-logic mechanism:** `src/domain/*.ts` is written environment-agnostic with explicit `.ts`-extension relative imports so the same files are imported directly by Deno edge functions (via `supabase/functions/_shared/domain.ts` re-export using relative paths into `../../../src/domain/`). Vitest tests them under Node. *(If `supabase functions deploy` bundling rejects out-of-tree imports, fallback locked in: a `predeploy` npm script copies `src/domain/*.ts` into `supabase/functions/_shared/domain/` — the files are identical either way.)*

---

## Domain Rules (locked, from PRD + Decision 8)

- Operating hours 06:00–22:00 (last bookable hour starts 21:00). Sundays fully closed.
- Tiers by *start hour* of each 1-hour slot, festivo overrides all: **Prime** = hours {6, 18} and any festivo hour → $80.000; **Core** = hours 8–17 inclusive and all Saturday hours → $70.000; **Flow** = hours {20} … per the tarifas flyer Flow is 8–9 pm → hour {20}. Hours 7, 19, 21 are unassigned by the flyer: assign **7 → Prime-adjacent? NO — locked: 7 → Core, 19 → Prime, 21 → Flow** (admin-editable in `tier_schedule`, so this is a seed default, not hardcoded).
- Price of a booking = sum of its hour-slot rates (can span tiers).
- Limits: ≤2h/booking (consecutive), ≤4h/day, ≤12h/ISO-week, ≤5 days in advance (date difference, today counts as day 0), no booking in the past.
- Holds: bookings and reservations in `pending_payment` hold their slot/spot for 15 min (`hold_expires_at`); expired holds are ignored by all availability queries and rejected by the webhook (DECLINED-after-expiry stays released; APPROVED-after-expiry honored only if slot/spot still free, else flagged `needs_review` for manual refund).
- Cancellation penalty: 0% if cancelled the same calendar day (America/Bogota) the booking was *made*; else 50%; 100% if >3 students have paid (confirmed reservations).
- Class: 1:1 with booking, capacity 1–5, price per spot, template saved on trainer profile.
- Payouts: due at class end + 24h; row created when booking confirmed & class has revenue; admin marks paid.
- Access code: admin pastes into booking; revealed to owning trainer from 1h before class start.
- Reviews: token link → 1–5 stars + optional comment; comment held for moderation; average visible only to the trainer.

## Database Schema (Task 4 reference)

Key tables (full SQL in task): `profiles` (auth users: trainer/admin role, can_book), `trainer_documents`, `class_templates`, `cubes`, `tier_rates` (prime/core/flow → cents, admin-editable), `tier_schedule` (day_type weekday|saturday|festivo × hour 6–21 → tier), `festivos` (date), `blocked_slots`, `bookings` (+ `EXCLUDE USING gist` on cube/date/hour-range where status active — prevents double-booking at the DB level even under races), `classes`, `reservations`, `payments` (wompi_transaction_id UNIQUE), `cancellations`, `refund_requests`, `payouts`, `reviews`, `notifications`.

RLS: trainers read/write own rows; anonymous can read published classes + own reservation by id (UUID is the bearer token); admin role full read + targeted writes; all payment-state mutations only via service-role (edge functions).

---

### Task 1: Repo + scaffold

- [ ] `git init` at root; `.gitignore` with `node_modules/`, `dist/`, `.env`, `.env.*`, `!.env.example`, `skills/`, `.DS_Store`
- [ ] Scaffold Vite React-TS app at root (`npm create vite@latest . -- --template react-ts` semantics; add files manually since root has docs/), install deps: `react-router-dom @supabase/supabase-js`, dev: `vitest jsdom @testing-library/react @types/node`
- [ ] `vite.config.ts` with vitest config (`environment: 'node'` default; jsdom for component tests via per-file directive)
- [ ] npm scripts: `dev`, `build` (`tsc -b && vite build`), `test` (`vitest run`), `test:watch`
- [ ] `public/_redirects` → `/* /index.html 200`
- [ ] `.env.example` with the four `VITE_` vars + comments
- [ ] Verify: `npm run build` passes; commit `chore: scaffold vite react ts app`

### Task 2: Domain — festivos + tiers + pricing (TDD)

Files: `src/domain/festivos.ts`, `src/domain/tiers.ts`, `src/domain/types.ts`, tests in `src/domain/__tests__/tiers.test.ts`.

- [ ] Failing tests: festivo detection (2026-01-01 yes, 2026-01-02 no, 2026-07-20 yes); tier resolution (Mon 6h→prime, Mon 9h→core, Mon 20h→flow, Sat 9h→core, Sat 6h→core *(saturday day_type wins all hours)*, festivo any hour→prime); price calc single hour 80000_00? — **COP cents: rates stored in cents, $80.000 COP = 8_000_000 cents** — and 2h spanning 17h(core)+18h(prime) = 7_000_000+8_000_000.
- [ ] Implement `FESTIVOS_2026: string[]` (18 official Colombian holidays 2026, ISO dates), `isFestivo(dateISO)`, `dayTypeOf(dateISO)` → `'sunday'|'festivo'|'saturday'|'weekday'`, `resolveTier(dateISO, hour, schedule)` and `priceForSlots(dateISO, hours[], schedule, rates)`. Schedule/rates passed in (DB-driven at runtime, seed defaults exported for tests/seed parity: `DEFAULT_TIER_SCHEDULE`, `DEFAULT_TIER_RATES`).
- [ ] Tests green; commit `feat(domain): tier schedule, festivos 2026, price calculation`

### Task 3: Domain — booking rules + cancellation (TDD)

Files: `src/domain/bookingRules.ts`, `src/domain/cancellation.ts`, tests.

- [ ] Failing tests for `validateBookingRequest(req, ctx)` returning `{ok:true, amountInCents}|{ok:false, error:Code}`: rejects Sunday, hour <6 or ≥22, non-consecutive hours, >2 hours, past date, >5 days ahead, daily cap (existing 3h + new 2h fails; 2h+2h ok then +1h fails), weekly cap at 12h, overlap with confirmed/held slot, blocked slot. ctx carries `now`, existing bookings (active = confirmed | pending within hold), blocked slots, schedule, rates.
- [ ] Failing tests for `computePenalty({bookingMadeAt, cancelledAt, amountInCents, paidStudents})`: same Bogota calendar day → 0; next day → 50%; 4 paid students → 100%; exactly 3 paid → 50%; boundary 23:59 vs 00:01 across Bogota midnight (uses fixed -05:00 offset, no DST in Colombia).
- [ ] Implement both modules (pure; date math via ISO strings + explicit -05:00 offset helpers in `types.ts`).
- [ ] Tests green; commit `feat(domain): booking validation rules and cancellation penalties`

### Task 4: Supabase project — schema, RLS, seed

Files: `supabase/config.toml`, `supabase/migrations/0001_schema.sql`, `0002_rls.sql`, `0003_seed.sql`.

- [ ] `supabase init` (creates config.toml); write `0001_schema.sql`: enums (`user_role`, `trainer_status`, `booking_status`, `class_status`, `reservation_status`, `payment_status`, `payment_type`, `payout_status`, `refund_status`, `review_status`, `doc_type`); all tables per schema section; `btree_gist` extension + exclusion constraint `EXCLUDE USING gist (cube_id WITH =, date WITH =, int4range(start_hour, end_hour) WITH &&) WHERE (status IN ('pending_payment','confirmed'))` — note: needs trigger to exclude *expired* pending holds → instead constraint covers `confirmed` only, and pending overlap handled in `create-booking` with `SELECT … FOR UPDATE` advisory lock on (cube,date); helper SQL functions `active_bookings_overlap()`; `updated_at` triggers.
- [ ] `0002_rls.sql`: enable RLS everywhere; policies per RLS section; `service_role` bypasses by design; public (anon) SELECT on published classes joined view `public_classes` (security-definer view exposing only safe columns + remaining spots).
- [ ] `0003_seed.sql`: one cube ("Cubo BiiO Cúcuta"), `tier_rates` (8_000_000 / 7_000_000 / 5_000_000 cents), `tier_schedule` rows mirroring `DEFAULT_TIER_SCHEDULE`, 18 `festivos` 2026 rows, support contact config row.
- [ ] Verify: `supabase db start` + `supabase db reset` apply cleanly (local Docker); if Docker unavailable, verify with `supabase db lint`/manual SQL review and note it in deployment doc.
- [ ] Commit `feat(db): schema, RLS policies, seed data`

### Task 5: Wompi shared core (TDD)

Files: `supabase/functions/_shared/wompi.ts`, `webhookCore.ts`, `cors.ts`; tests `src/domain/__tests__/webhookCore.test.ts` (core kept Node-testable: Web Crypto only).

- [ ] Failing tests for `verifyEventChecksum(event, secret)` (SHA-256 over concatenated properties + timestamp + secret per Wompi events doc) and `buildIntegritySignature(reference, amountInCents, currency, integritySecret)`.
- [ ] Failing tests for `processTransactionEvent(event, deps)` with injected fake deps (`getPayment`, `getRecord`, `confirmRecord`, `releaseRecord`, `insertPayment`, `flagNeedsReview`): duplicate transaction id → no-op; amount mismatch → flag, no confirm; APPROVED → confirm + payment row; DECLINED → release; APPROVED after hold expired and slot retaken → needs_review; out-of-order (APPROVED then stale PENDING) → status only moves forward.
- [ ] Implement; tests green; commit `feat(payments): wompi signature + webhook core with idempotency`

### Task 6: Edge functions

Files: `supabase/functions/{wompi-webhook,create-booking,create-reservation,cancel-booking,request-review}/index.ts`, `_shared/domain.ts`, `_shared/db.ts` (service-role client + the concrete deps implementing Task 5 interfaces).

- [ ] `wompi-webhook`: verify checksum (env `WOMPI_EVENTS_SECRET`) → `processTransactionEvent` with real deps → 200 fast. Confirm side effects: booking → status confirmed + payout row (due class end +24h); reservation → confirmed (capacity safety re-check); declined/voided/error → release hold.
- [ ] `create-booking` (JWT required, trainer approved + can_book): re-validate with `validateBookingRequest` against live DB state inside `pg_advisory_xact_lock(hashtext(cube_id||date))`; insert booking `pending_payment` + class (from template or new fields, capacity ≤5) + upsert template; return `{bookingId, checkout: {publicKey?no — frontend has it, reference, amountInCents, currency, integritySignature, redirectUrl}}` (integrity secret env `WOMPI_INTEGRITY_SECRET`).
- [ ] `create-reservation` (anon allowed): validate class published/open, confirmed+held(unexpired) count < capacity; insert reservation `pending_payment` with name/phone(/email); return checkout params.
- [ ] `cancel-booking` (JWT): owns booking, status confirmed, class not started; `computePenalty`; insert `cancellations` + `refund_requests` (one per confirmed reservation); set booking cancelled, class cancelled; notifications.
- [ ] `request-review`: input reservationId + email; store email, create `reviews` row `pending` with random token; return `/resena/:token` URL.
- [ ] Verify: `deno check supabase/functions/*/index.ts` passes; commit `feat(api): edge functions for payments, booking, reservation, cancellation, reviews`

### Task 7: Frontend foundation

Files: `src/lib/supabase.ts`, `src/lib/api.ts`, `src/lib/format.ts`, `src/auth/*`, `src/App.tsx`, `src/main.tsx`, `src/styles.css`, `src/components/*`.

- [ ] Supabase client from `import.meta.env`; AuthContext (session + profile fetch); RequireRole guard; router with all routes (es URLs: `/`, `/clases/:id`, `/reserva/:id`, `/entrenadores/registro`, `/entrenador/**`, `/admin/**`, `/resena/:token`); responsive layout (header, role nav, WhatsApp support link); `formatCOP` (cents → `$80.000`), Bogota date/hour formatting; shared components: `CalendarGrid` (week view, tier-colored slots), `StatusBadge`, `Money`, `Modal`, `Field`.
- [ ] Spanish-only copy throughout (no i18n lib; literal strings).
- [ ] Verify build; commit `feat(ui): app shell, auth, routing, shared components`

### Task 8: Student flow (guest)

Files: `src/pages/student/ClassListPage.tsx`, `ClassDetailPage.tsx`, `ReservationStatusPage.tsx`.

- [ ] Class list from `public_classes` view (date, time, trainer, price, remaining spots; hides full/closed/past). Detail page: info + form (nombre completo*, teléfono*, email opcional) → `create-reservation` → build Wompi checkout URL (`https://checkout.wompi.co/p/?public-key=…&currency=COP&amount-in-cents=…&reference=…&signature:integrity=…&redirect-url=<origin>/reserva/:id`) → `window.location.href`.
- [ ] `/reserva/:id`: polls reservation status every 3s (max ~3 min): pendiente → confirmada (✔ + "recibirás el comprobante de Wompi por correo") / rechazada / expirada. Reservation id kept in localStorage list "mis reservas".
- [ ] Verify build + manual walkthrough against local stack if running; commit `feat(student): class browsing and guest reservation with wompi checkout`

### Task 9: Trainer onboarding

Files: `src/pages/trainer/RegisterPage.tsx`, `OnboardingPage.tsx`, `DashboardPage.tsx` (status banner).

- [ ] Register: Supabase signUp (email+password, full name, phone) → profile row (role trainer, status pending docs). Onboarding: uploads to Storage bucket `trainer-docs` (cédula*, datos bancarios* form fields, aceptación de términos* checkbox + timestamp; certificaciones/RUT/foto opcionales) → `trainer_documents` rows; submit → status `submitted`.
- [ ] Dashboard shows status (pendiente/aprobado/rechazado) and locks booking until approved + can_book.
- [ ] Commit `feat(trainer): registration and onboarding document upload`

### Task 10: Trainer booking wizard + my bookings

Files: `src/pages/trainer/BookingWizardPage.tsx`, `BookingStatusPage.tsx`, `MyBookingsPage.tsx`.

- [ ] Wizard step 1: week CalendarGrid (next 5 days bookable) with tier prices per hour, blocked/Sunday/taken slots disabled; select 1–2 consecutive hours; live total via domain engine; client-side limit warnings (server re-validates).
- [ ] Step 2: class — pick saved template or new (título, descripción, precio por cupo, capacidad ≤5); summary with exact total across tiers → `create-booking` → Wompi redirect. `/entrenador/pago/:id` polls booking status (mirrors Task 8 pattern).
- [ ] MyBookings: upcoming/past; per booking: roster (paid students: nombre, teléfono, monto, estado), access code (revealed if `now ≥ start−1h`, else countdown), cancel button → penalty preview modal (domain calc) → `cancel-booking`; refund requests auto-listed; "cerrar inscripciones" toggle on class.
- [ ] Commit `feat(trainer): booking wizard with wompi payment, roster, access codes, cancellation`

### Task 11: Trainer payouts + rating

Files: `src/pages/trainer/PayoutsPage.tsx`, rating block in `DashboardPage.tsx`.

- [ ] Payouts table (clase, fecha, monto, vence class+24h, estado, pagado el); rating average (visible only to self) + count.
- [ ] Commit `feat(trainer): payout history and private rating view`

### Task 12: Admin panel

Files: `src/pages/admin/*` per file structure.

- [ ] Applications: list submitted trainers, view docs (signed URLs), edit public profile fields, approve/reject (+notification). Trainer list with `can_book` toggle.
- [ ] Schedule & pricing: edit `tier_rates`, `tier_schedule` (matrix day_type × hour), festivos table CRUD, blocked slots CRUD (Sundays auto-blocked by engine).
- [ ] Inspection: bookings (filter by date/status; paste access code field), classes + rosters, payments log (raw status, method, amounts).
- [ ] Payout log: owed/paid grouped by trainer, due timestamps, "marcar pagado".
- [ ] Refund requests: pending list with payment details + cancelled class; "marcar procesado" (executed in Wompi dashboard manually).
- [ ] Reviews moderation: pending comments → approve/hide.
- [ ] Commit `feat(admin): operations panel — approvals, pricing, inspection, payouts, refunds, moderation`

### Task 13: Reviews flow

Files: `src/pages/review/ReviewPage.tsx`, roster "solicitar reseña" button (Task 10 page) calling `request-review` and showing the copyable link / mailto.

- [ ] `/resena/:token`: load review by token (anon RLS by token), 1–5 stars + comment, single submission; thanks screen. Rating aggregates into trainer average (approved or pending — rating counts immediately; only the comment awaits moderation).
- [ ] Commit `feat(reviews): post-class review link and star rating`

### Task 14: Deployment artifacts + docs

Files: `docs/development/deployment.md` (new), `docs/development/local-setup.md` (rewrite), `README.md` (root, new), `.env.example` final.

- [ ] `deployment.md` runbook: Supabase project setup (link, `db push`, storage bucket + policies, `functions deploy`, secrets `WOMPI_EVENTS_SECRET`/`WOMPI_INTEGRITY_SECRET`/`WOMPI_PRIVATE_KEY?` (not needed — checkout only), admin user bootstrap SQL); Cloudflare Pages (build `npm run build`, output `dist`, env vars, `_redirects`); Wompi (sandbox vs prod keys, webhook URL registration per env, logo upload); go-live checklist from PRD §Testing (real $1.000 tx per method).
- [ ] Update `local-setup.md`: Supabase local stack (`supabase start`), `.env` setup, `supabase functions serve`, test commands.
- [ ] Commit `docs: deployment runbook and updated local setup`

### Task 15: Final verification

- [ ] `npm run build` clean; `npm test` all green; `deno check` all functions; `supabase db reset` applies (if Docker available).
- [ ] Self-review against PRD user stories 1–41: each maps to a shipped surface; note any consciously deferred item in README.
- [ ] Commit `chore: final verification pass`

---

## Self-Review Notes

- Story 23 (rating visible to trainer only) → Task 11/13. Story 40 (admin pastes lock code) → Task 12 inspection + Task 10 reveal logic. Story 9/27 (15-min holds) → lazy expiry predicates, Tasks 4/6. Story 21 (refund request in-platform) → cancel-booking auto-creates rows (Task 6) + admin queue (Task 12). Stories 32–41 all in Task 12 except 41 (moderation, Task 13/12).
- Hour-19/21/7 tier assignment is a seed default flagged for admin confirmation — recorded in deployment.md go-live checklist.
- Capacity: 5 everywhere (PRD), not 6 (old spec); Wompi plan Phase 3 line "capacity ≤ 6" is stale — PRD wins.
