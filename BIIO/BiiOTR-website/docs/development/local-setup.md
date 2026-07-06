# Local Development Setup

The BiiO app is a Vite + React + TypeScript SPA backed by Supabase (Postgres, Auth, Storage, Edge Functions) with Wompi Web Checkout for payments. This guide covers running it locally.

## Prerequisites

| Tool | Version | Check |
| --- | --- | --- |
| Node.js | 20+ | `node -v` |
| npm | bundled | `npm -v` |
| Supabase CLI | 2.x | `supabase -v` |
| Docker | running daemon | `docker info` (required for the local Supabase stack) |
| Deno | 1.40+ | `deno -V` (only for type-checking edge functions) |

## 1. Install dependencies

```bash
npm install
```

## 2. Start the local Supabase stack

```bash
supabase start          # boots Postgres, Auth, Storage, PostgREST in Docker
supabase db reset       # applies migrations 0001-0003 + seed data
```

`supabase start` prints the local **API URL** and **anon key**.

## 3. Configure the frontend

```bash
cp .env.example .env
```

Fill in:

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` — from `supabase start` output (local) or the Supabase dashboard (cloud dev project)
- `VITE_WOMPI_PUBLIC_KEY` — Wompi **sandbox** public key (`pub_test_…`)

## 4. Serve edge functions locally

Payments, bookings and reservations go through edge functions:

```bash
supabase functions serve --env-file supabase/.env.local
```

Create `supabase/.env.local` (gitignored) with:

```
WOMPI_EVENTS_SECRET=test_events_...
WOMPI_INTEGRITY_SECRET=test_integrity_...
```

To receive Wompi sandbox webhooks locally, expose the function with a tunnel (e.g. `cloudflared tunnel --url http://127.0.0.1:54321`) and register `<tunnel>/functions/v1/wompi-webhook` as the sandbox event URL.

## 5. Run the app

```bash
npm run dev             # http://127.0.0.1:5173
```

Create an admin: register as a trainer in the UI, then in `supabase db` SQL:

```sql
update profiles set role = 'admin', trainer_status = 'approved' where email = 'you@example.com';
```

## 6. Tests and checks

```bash
npm test                                    # Vitest: domain engine + webhook core (39 tests)
npm run build                               # type-check + production build
deno check supabase/functions/*/index.ts    # type-check edge functions
```

The test suites cover the two highest-value seams per the PRD: the booking rules engine (tier pricing, festivos, limits, penalties) and the Wompi webhook core (signature, idempotency, amount tampering, out-of-order events, hold-expiry races).

## Project layout

```text
.
├── src/
│   ├── domain/              # Pure business logic, shared with edge functions, fully tested
│   ├── lib/                 # Supabase client, API wrappers, formatting
│   ├── auth/                # Session context + role guards
│   ├── components/          # Shared UI (calendar grid, badges, modal…)
│   └── pages/
│       ├── student/         # Public browsing + guest reservation (no account)
│       ├── trainer/         # Onboarding, booking wizard, roster, payouts
│       ├── admin/           # Operations panel (tabs)
│       └── review/          # Star-rating page via token link
├── supabase/
│   ├── migrations/          # 0001 schema · 0002 RLS · 0003 seed
│   └── functions/           # wompi-webhook, create-booking, create-reservation,
│                            # cancel-booking, request-review, _shared/
└── docs/
    ├── development/         # PRD, Wompi plan, this guide, deployment.md
    └── business/            # Business documentation (pre-PRD; PRD supersedes)
```

## Troubleshooting

- **"Faltan VITE_SUPABASE_URL…" on startup** — copy `.env.example` to `.env` and fill it in.
- **Payments never confirm locally** — the webhook isn't reaching your machine; check the tunnel and the sandbox event URL, or simulate by POSTing a signed event to the function.
- **`supabase db reset` fails** — make sure Docker is running and ports 54321-54324 are free.
- **Edge function 401 on create-reservation** — supabase-js sends the anon key automatically; if calling with curl, add `Authorization: Bearer <anon key>`.

Deployment to production: see [deployment.md](./deployment.md).
