# Class Templates, Trainer Catalog, and Admin Segmentation — Design

**Date:** 2026-05-25
**Status:** Draft for review
**Scope:** Frontend prototype (Vite + React, mock store). No backend.

## 1. Problem

The current prototype models a `TrainingClass` as a one-shot entity bound 1:1 to a single `Booking` (one cube, one time). Consequences:

- A trainer cannot reuse the description, style, price, capacity, or prep notes of a class they have already designed. Every new booking forces them to retype everything.
- The trainer experience surfaces only one "next class" — there is no catalog of the trainer's own classes.
- Class density per cube is uneven (3 of 6 cubes only have 1 session in the seed data), so the student feed for some cities feels sparse.
- The admin view is a flat dashboard. It cannot segment by city, drill into a cube, or cross-reference trainers ↔ classes ↔ students at a per-location granularity.

## 2. Goals

1. Each cube has **2–3 scheduled sessions** in the next 30 days so the student feed is dense in every city.
2. A trainer's class becomes a **reusable definition** they can apply to any cube, in any city, on any future date.
3. The **trainer experience** shows that trainer's catalog of classes plus their upcoming sessions across cubes/cities.
4. The **admin experience** exposes all data flowing between trainers, classes, sessions, and students, segmented by city and by individual cube within a city.
5. Diego is the showcase trainer whose templates are used across **two cities** (Cúcuta and Bucaramanga), proving the reuse capability end-to-end. All other trainers operate in one city.
6. The student experience stays **trainer-agnostic** — students browse classes for their city in the next 30 days; the trainer is revealed on the card but is not a filter.

## 3. Non-goals (YAGNI)

- Real authentication or per-trainer login.
- Payment gateway changes (Wompi/PSE) or proof-of-payment file storage changes.
- Multi-trainer login picker in the demo. The trainer workspace remains hard-coded to Diego.
- Template versioning, template sharing between trainers, template marketplace.
- Calendar conflict detection beyond what already exists implicitly.
- Mobile-specific UI polish beyond what the current CSS already supports.
- Backend migration concerns — there is no production database yet.

## 4. Data model

### 4.1 New entity: `ClassTemplate`

```ts
interface ClassTemplate {
  id: string;
  trainerId: string;            // owner; templates are private to a trainer
  title: string;
  description: string;
  trainingStyle: string;
  durationMinutes: number;
  defaultStudentPrice: number;
  defaultCapacity: number;
  preparationNotes: string;
  createdAt: string;            // ISO timestamp
  archived: boolean;            // soft-delete; archived templates hidden from "schedule"
}
```

Templates are **owned by a single trainer**. They are not shared. Archiving hides them from the schedule flow but preserves them for audit/history.

### 4.2 Modified entity: `TrainingClass` (now a "session")

Add a single field:

```ts
interface TrainingClass {
  // ...existing fields unchanged...
  templateId: string;           // NEW — provenance pointer; required
}
```

A `TrainingClass` row continues to represent **one scheduled session** at one cube and one time. All existing fields (`title`, `description`, `trainingStyle`, `durationMinutes`, `studentPrice`, `capacity`, `acceptedSpots`, `heldSpots`, `status`, `preparationNotes`, `bookingId`, `trainerId`, `cubeId`) remain.

**Snapshot semantics:**
- When a session is created from a template, every overlapping field is **copied** from the template at creation time.
- Editing a template after the fact does **not** mutate existing sessions.
- Editing one session does **not** mutate the template or other sessions.
- This gives a clean audit trail ("what did the class look like when the student signed up?") and avoids retroactive surprises.

### 4.3 Database type addition

`BiioDatabase` gains one array:

```ts
interface BiioDatabase {
  // ...existing arrays...
  classTemplates: ClassTemplate[];
}
```

### 4.4 Seed-data migration

The existing 9 seed sessions are retrofitted:
- For each existing session, a `ClassTemplate` is created (owned by that session's trainer) carrying the session's title/description/style/duration/price/capacity/prep notes.
- The session's new `templateId` points to that template.
- Where two seed sessions share the same trainer and identical content, they share one template (Diego will deliberately have one template reused across Cúcuta and Bucaramanga — see §4.5).

The store's `SCHEMA_VERSION` is bumped (currently `2` → `3`). On version mismatch the store reseeds, which is acceptable for the prototype.

### 4.5 Seed data — class density and cross-city demo

Target state in the seed:

- **Diego** owns **2 templates**: "HIIT funcional 45" and a second "Potencia urbana" template. The first is scheduled in **both Cúcuta (Cubo Riviera)** and **Bucaramanga (Cubo Girón)** — the cross-city reuse showcase. The second runs in Cúcuta.
- **All other trainers** operate in a single city. Each owns 1 template, used 1–2 times in their city.
- **Each of the 6 cubes** has **2–3 sessions** scheduled within the next 30 days (dates derived from a base "today" of 2026-05-25). Times are spread morning/evening so the student feed shows variety.

Approximate distribution (final counts may shift by ±1 during implementation):

| Cube              | City         | Sessions |
|-------------------|--------------|----------|
| Cubo Riviera      | Cúcuta       | 3        |
| Cubo Centro       | Cúcuta       | 2        |
| Cubo Girón        | Bucaramanga  | 3        |
| Cubo Cabecera     | Bucaramanga  | 2        |
| Cubo Poblado      | Medellín     | 3        |
| Cubo Laureles     | Medellín     | 2        |

## 5. Store changes

New pure functions in `src/data/store.ts`:

- `createClassTemplate(database, input): BiioDatabase`
- `updateClassTemplate(database, templateId, patch): BiioDatabase`
- `archiveClassTemplate(database, templateId): BiioDatabase`
- `scheduleSessionFromTemplate(database, input): BiioDatabase` — atomically creates the `Booking` **and** the snapshotted `TrainingClass`, returning the new database. Replaces the existing two-step `reserveCubeBooking` + `createClassFromBooking` for the new flow. The two old functions stay (used by tests / other paths) but are no longer wired into the trainer UI.

`scheduleSessionFromTemplate` input:

```ts
interface ScheduleSessionInput {
  trainerId: string;
  templateId: string;
  cubeId: string;
  startTime: string;          // ISO
  durationMinutes: number;
  overrides?: {               // optional per-session adjustments
    studentPrice?: number;
    capacity?: number;
    preparationNotes?: string;
  };
}
```

All new functions follow the existing immutable-update + audit-event + notification pattern already in the store. Audit summary examples:

- "Diego creó la plantilla *HIIT funcional 45*."
- "Diego programó *HIIT funcional 45* en Cubo Girón (Bucaramanga)."

Helper additions:

- `getTrainerTemplates(database, trainerId)` — non-archived templates for a trainer.
- `getSessionsForTrainer(database, trainerId, withinDays = 30)` — upcoming sessions.
- `getSessionsForCube(database, cubeId, withinDays = 30)`.
- `aggregateByCity(database)` — returns `{ city, kpis, cubes: [{cubeId, kpis}] }` used by the admin view.

These helpers live in `src/data/store.ts` next to the existing exports.

## 6. Trainer experience UI

The trainer workspace (`TrainerExperience` in `src/App.tsx`) is restructured into four panels:

1. **Mis clases (Class catalog)** — card grid of Diego's `ClassTemplate`s. Each card shows title, style chip, default price/capacity, total sessions scheduled, and a "used in: Cúcuta, Bucaramanga" location summary. Card actions: **Programar sesión**, **Editar**, **Archivar**.
2. **Próximas sesiones** — chronological list (next 30 days) of Diego's sessions across all cubes/cities. Each row shows date, time, cube + city, occupancy, status. Clicking a row scrolls to its proof-validation list.
3. **Comprobantes** — unchanged behavior; pending proofs for any of Diego's sessions.
4. **Día de clase** — unchanged checklist.

### 6.1 "Programar sesión" flow

A single inline form (no router, no modal library) with four steps rendered as stacked fieldsets:

1. **Plantilla** — pick an existing template, or "+ Nueva plantilla" which expands inline fields for title/style/description/duration/default price/default capacity/prep notes.
2. **Cubo** — list of all 6 cubes, grouped by city. Each cube shows name, neighborhood, base price, capacity. Selection is required.
3. **Fecha y hora** — date input (defaulting to "tomorrow") + time + duration (prefilled from template, overridable).
4. **Ajustes de esta sesión** (optional) — override student price, capacity, prep notes for this session only.

Submit calls `scheduleSessionFromTemplate`. On success: form collapses, a toast/notification confirms, the new session appears in "Próximas sesiones", and the template card's session count increments.

### 6.2 Template editing

Inline expansion on the template card: editable title/description/style/duration/defaults/notes. Save calls `updateClassTemplate`. Past sessions remain unchanged (snapshot semantics).

## 7. Student experience UI

The `StudentExperience` component changes minimally:

- **Date filter:** only sessions whose `startTime` falls within the next 30 days from "today" are listed.
- **Empty state copy** updates to reflect the 30-day window.
- The existing city filter, search box, style chips, and card layout are preserved.
- The detail panel is unchanged; trainer is still revealed on the selected card.

No new components. Filter logic lives in the existing `filteredClasses` computation.

## 8. Admin experience UI

The `AdminExperience` component is restructured into a city-first drill-down:

### 8.1 Layout

1. **Top — City scope selector + KPI strip.** Tabs: "Todas", "Cúcuta", "Bucaramanga", "Medellín". KPI strip (recomputed when scope changes): utilization %, cube revenue (COP), pending proofs, accepted reservations, active trainers, scheduled sessions in scope.
2. **Middle — Cube cards in selected city.** One card per cube belonging to the selected city (hidden when scope is "Todas"). Each card shows the same KPIs scoped to that single cube and a "filtrar" toggle that pins the bottom tables to that cube.
3. **Bottom — Four tables.** All four tables respect the active city + optional cube filter:
   - **Trainers** — name, city of operation, # templates, # sessions in scope, accepted students in scope, rating.
   - **Plantillas (Classes)** — title, owner, # sessions in scope, cubes used, total students, avg session price.
   - **Sesiones** — datetime, cube, trainer, template title, occupancy `accepted/capacity`, status, derived revenue.
   - **Reservas / Alumnos** — student, class, trainer, cube, status, proof label, createdAt, trainerActionAt.
4. **Side — Auditoría timeline.** Existing audit timeline panel, unchanged.

### 8.2 Computation

All KPIs and table rows are pure derivations from `BiioDatabase` via the `aggregateByCity` and per-cube helpers added in §5. No new state shape beyond the active city/cube filter held in component state.

## 9. Affected files

- `src/data/types.ts` — add `ClassTemplate`, extend `TrainingClass` with `templateId`, extend `BiioDatabase` with `classTemplates`.
- `src/data/mockData.ts` — expanded seed: new templates, retrofit existing sessions with `templateId`, add new sessions to reach 2–3 per cube, add Diego's second-city session.
- `src/data/store.ts` — bump `SCHEMA_VERSION` to 3, add the new functions and helpers from §5, update `needsReseed` to detect the new shape.
- `src/data/store.test.ts` — update existing tests for the new shape, add tests for `createClassTemplate`, `scheduleSessionFromTemplate`, snapshot independence, archive behavior.
- `src/App.tsx` — restructure `TrainerExperience` and `AdminExperience`, add the schedule-session form, add the 30-day filter in `StudentExperience`.
- `src/App.test.tsx` — update affected assertions.
- `src/styles.css` — add styles for the new template cards, schedule form fieldsets, admin tables (reusing existing tokens; no new color system).

## 10. Testing

Unit tests in `src/data/store.test.ts`:

- Creating a template adds it to `classTemplates` and produces an audit event.
- Scheduling a session from a template creates a `Booking` + `TrainingClass` whose fields are a snapshot of the template at that moment.
- Editing a template after a session exists leaves that session's fields unchanged.
- Applying per-session overrides at scheduling time changes the session but not the template.
- Archiving a template hides it from `getTrainerTemplates` but not from past sessions.
- Diego has at least one template used in two different cities after seeding.
- Each cube has at least 2 sessions within the next 30 days after seeding.

Component-level tests in `src/App.test.tsx` are updated where existing assertions reference removed UI (e.g., the two-button "Reservar cubo" / "Publicar clase" path).

## 11. Open questions

None blocking. Possible follow-ups (out of scope here):

- Should templates be exportable/sharable across trainers? Not now.
- Should a template carry a "preferred cube" hint? Not now.
- Should the student see "this is a recurring class — see other dates" cross-links? Not now.

## 12. Approval

This design captures the agreed-upon shape from the brainstorming session. On approval, the next step is to invoke the `superpowers:writing-plans` skill to produce a step-by-step implementation plan.
