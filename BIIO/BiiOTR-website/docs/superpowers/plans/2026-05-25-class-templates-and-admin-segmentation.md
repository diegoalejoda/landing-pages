# Class Templates & Admin Segmentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Introduce reusable `ClassTemplate` per trainer, restructure the trainer workspace to show a class catalog and upcoming sessions, scope the student feed to the next 30 days, and rebuild the admin view with city → cube drill-down across trainers, classes, sessions, and reservations.

**Architecture:** Frontend-only Vite + React + TypeScript prototype with an immutable mock store persisted to `localStorage`. We add one new entity (`ClassTemplate`), one field on `TrainingClass` (`templateId`), new pure store functions, and rebuild three UI components in `src/App.tsx`. A new `src/lib/dates.ts` centralizes a `REFERENCE_TODAY` so dated filters are deterministic in tests and consistent across the demo.

**Tech Stack:** TypeScript 5.9, React 19, Vite 7, Vitest 4, Testing Library, lucide-react icons. Pure-function store pattern already established in `src/data/store.ts`.

**Spec:** [docs/superpowers/specs/2026-05-25-class-templates-and-admin-segmentation-design.md](../specs/2026-05-25-class-templates-and-admin-segmentation-design.md)

---

## File Structure

**Created**
- `src/lib/dates.ts` — `REFERENCE_TODAY` constant + `isWithinNextDays(iso, days, ref?)` helper.
- `src/lib/dates.test.ts` — unit tests for the date helper.

**Modified**
- `src/data/types.ts` — add `ClassTemplate`, `ClassTemplateInput`, `ScheduleSessionInput`, `templateId` field on `TrainingClass`, `classTemplates` array on `BiioDatabase`.
- `src/data/store.ts` — bump `SCHEMA_VERSION` to `3`; update `needsReseed`; add `createClassTemplate`, `updateClassTemplate`, `archiveClassTemplate`, `scheduleSessionFromTemplate`, `getTrainerTemplates`, `getSessionsForTrainer`, `getSessionsForCube`, `aggregateByCity`.
- `src/data/mockData.ts` — add `classTemplates` array; retrofit each existing `TrainingClass` with `templateId`; expand seed to 2–3 sessions per cube; create Diego's "HIIT funcional 45" session in Bucaramanga (Cubo Girón) reusing his Cúcuta template.
- `src/data/store.test.ts` — update existing assertions for the new class density and shape; add tests for templates, snapshot independence, archive, schedule flow, and the city aggregator.
- `src/App.tsx` — refactor `TrainerExperience` into catalog + upcoming sessions + schedule form + proofs + checklist; add the 30-day window filter in `StudentExperience`; rebuild `AdminExperience` with city tabs + cube cards + 4 filterable tables.
- `src/App.test.tsx` — update tests that depend on the old trainer two-button flow; add a smoke test that the trainer catalog and admin city tabs render.
- `src/styles.css` — append styles for template cards, schedule form, admin city tabs, cube cards, admin tables.

**Untouched**
- `index.html`, `vite.config.ts`, `tsconfig*`, `src/main.tsx`, landing page section of `src/App.tsx`.

---

## Conventions

- All store functions return a new `BiioDatabase` (immutable update pattern already in the file). Never mutate in place.
- Every state-changing store function appends an `AuditEvent` describing the action, in Spanish, matching the existing tone ("Diego programó *HIIT funcional 45* en Cubo Girón").
- All UI copy is Spanish, matching existing strings.
- After every task, run `npm test` and confirm it passes before committing.
- Commits are scoped per task. Commit message convention: `feat:` for new behavior, `refactor:` for restructure, `test:` for test-only changes, `chore:` for housekeeping.
- The base commit for this plan is the design-spec commit already on `main` (`951f8a9`).

---

## Task 1: Add date helper module

**Files:**
- Create: `src/lib/dates.ts`
- Create: `src/lib/dates.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/dates.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { REFERENCE_TODAY, isWithinNextDays } from "./dates";

describe("REFERENCE_TODAY", () => {
  it("is the 2026-05-25 anchor used across the prototype", () => {
    expect(REFERENCE_TODAY).toBe("2026-05-25T12:00:00-05:00");
  });
});

describe("isWithinNextDays", () => {
  const ref = "2026-05-25T12:00:00-05:00";

  it("returns true for an ISO timestamp later today", () => {
    expect(isWithinNextDays("2026-05-25T18:00:00-05:00", 30, ref)).toBe(true);
  });

  it("returns true for a timestamp 29 days ahead", () => {
    expect(isWithinNextDays("2026-06-23T12:00:00-05:00", 30, ref)).toBe(true);
  });

  it("returns false for a timestamp 31 days ahead", () => {
    expect(isWithinNextDays("2026-06-25T13:00:00-05:00", 30, ref)).toBe(false);
  });

  it("returns false for a timestamp before the reference", () => {
    expect(isWithinNextDays("2026-05-24T12:00:00-05:00", 30, ref)).toBe(false);
  });

  it("defaults the reference to REFERENCE_TODAY when omitted", () => {
    expect(isWithinNextDays("2026-05-25T18:00:00-05:00", 30)).toBe(true);
    expect(isWithinNextDays("2026-04-01T12:00:00-05:00", 30)).toBe(false);
  });
});
```

- [ ] **Step 2: Run tests, verify they fail**

Run: `npm test -- src/lib/dates.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/lib/dates.ts`**

```ts
export const REFERENCE_TODAY = "2026-05-25T12:00:00-05:00";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const isWithinNextDays = (iso: string, days: number, reference: string = REFERENCE_TODAY): boolean => {
  const target = new Date(iso).getTime();
  const start = new Date(reference).getTime();
  if (Number.isNaN(target) || Number.isNaN(start)) return false;
  const end = start + days * MS_PER_DAY;
  return target >= start && target <= end;
};
```

- [ ] **Step 4: Run tests, verify they pass**

Run: `npm test -- src/lib/dates.test.ts`
Expected: PASS, 6 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/dates.ts src/lib/dates.test.ts
git commit -m "feat: add REFERENCE_TODAY anchor and isWithinNextDays helper"
```

---

## Task 2: Extend types with `ClassTemplate` and `templateId`

**Files:**
- Modify: `src/data/types.ts`

- [ ] **Step 1: Append new types and extend existing ones**

In `src/data/types.ts`, add the new entity, input types, and extend the database. Place these additions after the existing `Reservation` interface and before `Notification`:

```ts
export interface ClassTemplate {
  id: string;
  trainerId: string;
  title: string;
  description: string;
  trainingStyle: string;
  durationMinutes: number;
  defaultStudentPrice: number;
  defaultCapacity: number;
  preparationNotes: string;
  createdAt: string;
  archived: boolean;
}

export interface ClassTemplateInput {
  trainerId: string;
  title: string;
  description: string;
  trainingStyle: string;
  durationMinutes: number;
  defaultStudentPrice: number;
  defaultCapacity: number;
  preparationNotes: string;
}

export interface ScheduleSessionInput {
  trainerId: string;
  templateId: string;
  cubeId: string;
  startTime: string;
  durationMinutes: number;
  overrides?: {
    studentPrice?: number;
    capacity?: number;
    preparationNotes?: string;
  };
}
```

Then modify the existing `TrainingClass` interface to add the required `templateId` field (place it right after `cubeId`):

```ts
export interface TrainingClass {
  id: string;
  bookingId: string;
  trainerId: string;
  cubeId: string;
  templateId: string;
  title: string;
  description: string;
  trainingStyle: string;
  durationMinutes: number;
  studentPrice: number;
  capacity: number;
  acceptedSpots: number;
  heldSpots: number;
  status: ClassStatus;
  preparationNotes: string;
}
```

And extend `BiioDatabase` to include the new array:

```ts
export interface BiioDatabase {
  users: User[];
  trainers: TrainerProfile[];
  cubes: Cube[];
  bookings: Booking[];
  classTemplates: ClassTemplate[];
  classes: TrainingClass[];
  reservations: Reservation[];
  notifications: Notification[];
  reviews: Review[];
  incidents: Incident[];
  auditEvents: AuditEvent[];
}
```

- [ ] **Step 2: Run typecheck and tests — expect failures in mockData/store/store.test**

Run: `npm test`
Expected: FAIL — TypeScript errors in `src/data/mockData.ts` (missing `templateId` and `classTemplates`) and in `src/data/store.ts` (`createClassFromBooking` builds a `TrainingClass` without `templateId`). These are resolved in Tasks 3–5.

(Do not commit yet — the types are the contract; we commit them together with the seed/store updates that satisfy them, in Task 5.)

---

## Task 3: Seed `classTemplates` and retrofit `mockData.ts`

**Files:**
- Modify: `src/data/mockData.ts`

This task expands seed data to the spec target (2–3 sessions per cube, Diego cross-city) and adds the `classTemplates` array. All existing 9 sessions get a `templateId`.

- [ ] **Step 1: Add `classTemplates` array after the `cubes` array**

Insert immediately after the `cubes: [...]` block and before `bookings: [...]` inside `seedDatabase`:

```ts
  classTemplates: [
    {
      id: "template-hiit-funcional-45",
      trainerId: "trainer-diego",
      title: "HIIT funcional 45",
      description: "Circuito de resistencia y movilidad para activar metabolismo sin máquinas pesadas.",
      trainingStyle: "Funcional",
      durationMinutes: 45,
      defaultStudentPrice: 32000,
      defaultCapacity: 6,
      preparationNotes: "Trae termo, ropa cómoda y llega 10 minutos antes.",
      createdAt: "2026-04-20T10:00:00-05:00",
      archived: false
    },
    {
      id: "template-potencia-urbana",
      trainerId: "trainer-diego",
      title: "Potencia urbana",
      description: "Bloques de fuerza y cardio alternados con descansos cortos para grupos reducidos.",
      trainingStyle: "Funcional",
      durationMinutes: 45,
      defaultStudentPrice: 30000,
      defaultCapacity: 6,
      preparationNotes: "Hidratación obligatoria. No recomendado con lesiones activas de rodilla.",
      createdAt: "2026-04-22T10:00:00-05:00",
      archived: false
    },
    {
      id: "template-movilidad-am",
      trainerId: "trainer-valeria",
      title: "Movilidad activa AM",
      description: "Sesión de apertura articular, respiración y activación para empezar el día sin impacto.",
      trainingStyle: "Movilidad",
      durationMinutes: 50,
      defaultStudentPrice: 28000,
      defaultCapacity: 6,
      preparationNotes: "Ideal para principiantes. Trae mat personal si lo prefieres.",
      createdAt: "2026-04-20T10:00:00-05:00",
      archived: false
    },
    {
      id: "template-hiit-giron-express",
      trainerId: "trainer-laura",
      title: "HIIT Girón express",
      description: "Intervalos de alta intensidad con enfoque en técnica y control postural.",
      trainingStyle: "HIIT",
      durationMinutes: 40,
      defaultStudentPrice: 34000,
      defaultCapacity: 6,
      preparationNotes: "Llega 10 minutos antes para calentamiento guiado.",
      createdAt: "2026-04-21T10:00:00-05:00",
      archived: false
    },
    {
      id: "template-fuerza-funcional-pm",
      trainerId: "trainer-jorge",
      title: "Fuerza funcional PM",
      description: "Progresiones de empuje, tracción y core con kettlebells y bandas.",
      trainingStyle: "Fuerza",
      durationMinutes: 50,
      defaultStudentPrice: 36000,
      defaultCapacity: 5,
      preparationNotes: "Trae toalla y botella. Guantes opcionales.",
      createdAt: "2026-04-21T10:00:00-05:00",
      archived: false
    },
    {
      id: "template-yoga-flow-cabecera",
      trainerId: "trainer-paula",
      title: "Yoga flow Cabecera",
      description: "Secuencia suave de movilidad y respiración para recuperación activa.",
      trainingStyle: "Wellness",
      durationMinutes: 55,
      defaultStudentPrice: 30000,
      defaultCapacity: 5,
      preparationNotes: "Ropa cómoda y mat. Bloques disponibles en cubo.",
      createdAt: "2026-04-22T10:00:00-05:00",
      archived: false
    },
    {
      id: "template-box-funcional-poblado",
      trainerId: "trainer-andres",
      title: "Box funcional Poblado",
      description: "Combinaciones de potencia y agilidad en estaciones de box funcional.",
      trainingStyle: "Box",
      durationMinutes: 45,
      defaultStudentPrice: 38000,
      defaultCapacity: 6,
      preparationNotes: "Calzado cerrado obligatorio. Sin joyas sueltas.",
      createdAt: "2026-04-23T10:00:00-05:00",
      archived: false
    },
    {
      id: "template-cardio-sunrise",
      trainerId: "trainer-sofia",
      title: "Cardio sunrise",
      description: "Cardio progresivo con bicis y cuerda para arrancar el día con energía.",
      trainingStyle: "Cardio",
      durationMinutes: 40,
      defaultStudentPrice: 35000,
      defaultCapacity: 6,
      preparationNotes: "Sesión matutina. Desayuno ligero recomendado.",
      createdAt: "2026-04-23T10:00:00-05:00",
      archived: false
    },
    {
      id: "template-movilidad-laureles",
      trainerId: "trainer-mateo",
      title: "Movilidad Laureles",
      description: "Trabajo de movilidad y estabilidad para corredores y oficinistas.",
      trainingStyle: "Movilidad",
      durationMinutes: 50,
      defaultStudentPrice: 33000,
      defaultCapacity: 6,
      preparationNotes: "Perfecto post-trabajo. Trae ropa cómoda.",
      createdAt: "2026-04-24T10:00:00-05:00",
      archived: false
    }
  ],
```

- [ ] **Step 2: Add `templateId` to every existing class in the `classes` array**

Edit each of the 9 existing entries inside `classes: [...]` and add a `templateId` field right after `cubeId`:

| Class id                       | templateId                          |
|--------------------------------|-------------------------------------|
| `class-functional-evening`     | `template-hiit-funcional-45`        |
| `class-mobility-flow`          | `template-movilidad-am`             |
| `class-power-circuit`          | `template-potencia-urbana`          |
| `class-bca-hiit`               | `template-hiit-giron-express`       |
| `class-bca-strength`           | `template-fuerza-funcional-pm`      |
| `class-bca-yoga`               | `template-yoga-flow-cabecera`       |
| `class-med-box`                | `template-box-funcional-poblado`    |
| `class-med-cardio`             | `template-cardio-sunrise`           |
| `class-med-mobility`           | `template-movilidad-laureles`       |

Example shape after edit (apply the same pattern to all 9):

```ts
{
  id: "class-functional-evening",
  bookingId: "booking-functional-evening",
  trainerId: "trainer-diego",
  cubeId: "cube-riviera-functional",
  templateId: "template-hiit-funcional-45",
  title: "HIIT funcional 45",
  // ...rest unchanged
}
```

- [ ] **Step 3: Add the Diego cross-city demo booking + session in Bucaramanga**

This is the key spec showcase: Diego's `template-hiit-funcional-45` reused at Cubo Girón.

Append to `bookings: [...]` (after the existing last booking):

```ts
    {
      id: "booking-diego-bca-hiit",
      trainerId: "trainer-diego",
      cubeId: "cube-bca-giron",
      startTime: "2026-06-04T18:00:00-05:00",
      durationMinutes: 60,
      price: 54000,
      status: "confirmed",
      paymentStatus: "paid",
      termsAccepted: true,
      complimentaryWaiver: false,
      accessReleaseTime: "2026-06-04T17:00:00-05:00"
    },
```

Append to `classes: [...]`:

```ts
    {
      id: "class-diego-bca-hiit",
      bookingId: "booking-diego-bca-hiit",
      trainerId: "trainer-diego",
      cubeId: "cube-bca-giron",
      templateId: "template-hiit-funcional-45",
      title: "HIIT funcional 45",
      description: "Circuito de resistencia y movilidad para activar metabolismo sin máquinas pesadas.",
      trainingStyle: "Funcional",
      durationMinutes: 45,
      studentPrice: 32000,
      capacity: 6,
      acceptedSpots: 0,
      heldSpots: 0,
      status: "published",
      preparationNotes: "Trae termo, ropa cómoda y llega 10 minutos antes.",
    },
```

- [ ] **Step 4: Add the extra sessions to reach 2–3 per cube**

Current per-cube counts: Riviera 2, Centro 1, Girón 2 (3 with Diego's cross-city), Cabecera 1, Poblado 2, Laureles 1. Target: 2–3 per cube. Add **one** extra session each for Centro, Cabecera, and Laureles.

Append to `bookings: [...]`:

```ts
    {
      id: "booking-valeria-centro-pm",
      trainerId: "trainer-valeria",
      cubeId: "cube-centro-mobility",
      startTime: "2026-06-02T18:30:00-05:00",
      durationMinutes: 60,
      price: 46000,
      status: "confirmed",
      paymentStatus: "paid",
      termsAccepted: true,
      complimentaryWaiver: false,
      accessReleaseTime: "2026-06-02T17:30:00-05:00"
    },
    {
      id: "booking-paula-cabecera-pm",
      trainerId: "trainer-paula",
      cubeId: "cube-bca-cabecera",
      startTime: "2026-06-03T19:00:00-05:00",
      durationMinutes: 60,
      price: 48000,
      status: "confirmed",
      paymentStatus: "paid",
      termsAccepted: true,
      complimentaryWaiver: false,
      accessReleaseTime: "2026-06-03T18:00:00-05:00"
    },
    {
      id: "booking-mateo-laureles-am",
      trainerId: "trainer-mateo",
      cubeId: "cube-med-laureles",
      startTime: "2026-06-05T07:00:00-05:00",
      durationMinutes: 60,
      price: 58000,
      status: "confirmed",
      paymentStatus: "paid",
      termsAccepted: true,
      complimentaryWaiver: false,
      accessReleaseTime: "2026-06-05T06:00:00-05:00"
    },
```

Append to `classes: [...]`:

```ts
    {
      id: "class-valeria-centro-pm",
      bookingId: "booking-valeria-centro-pm",
      trainerId: "trainer-valeria",
      cubeId: "cube-centro-mobility",
      templateId: "template-movilidad-am",
      title: "Movilidad activa AM",
      description: "Sesión de apertura articular, respiración y activación para empezar el día sin impacto.",
      trainingStyle: "Movilidad",
      durationMinutes: 50,
      studentPrice: 28000,
      capacity: 6,
      acceptedSpots: 0,
      heldSpots: 0,
      status: "published",
      preparationNotes: "Ideal para principiantes. Trae mat personal si lo prefieres."
    },
    {
      id: "class-paula-cabecera-pm",
      bookingId: "booking-paula-cabecera-pm",
      trainerId: "trainer-paula",
      cubeId: "cube-bca-cabecera",
      templateId: "template-yoga-flow-cabecera",
      title: "Yoga flow Cabecera",
      description: "Secuencia suave de movilidad y respiración para recuperación activa.",
      trainingStyle: "Wellness",
      durationMinutes: 55,
      studentPrice: 30000,
      capacity: 5,
      acceptedSpots: 0,
      heldSpots: 0,
      status: "published",
      preparationNotes: "Ropa cómoda y mat. Bloques disponibles en cubo."
    },
    {
      id: "class-mateo-laureles-am",
      bookingId: "booking-mateo-laureles-am",
      trainerId: "trainer-mateo",
      cubeId: "cube-med-laureles",
      templateId: "template-movilidad-laureles",
      title: "Movilidad Laureles",
      description: "Trabajo de movilidad y estabilidad para corredores y oficinistas.",
      trainingStyle: "Movilidad",
      durationMinutes: 50,
      studentPrice: 33000,
      capacity: 6,
      acceptedSpots: 0,
      heldSpots: 0,
      status: "published",
      preparationNotes: "Perfecto post-trabajo. Trae ropa cómoda."
    },
```

After this task: total templates = 9, total bookings = 13, total classes = 13. Per-cube distribution: Riviera 2, Centro 2, Girón 3 (Laura + Jorge + Diego), Cabecera 2, Poblado 2, Laureles 2. (Spec target was 2–3 per cube — met.)

- [ ] **Step 5: Do not run tests yet**

Store and tests still need work. Hold off; we'll verify at the end of Task 5.

---

## Task 4: Update store with template + session functions

**Files:**
- Modify: `src/data/store.ts`

- [ ] **Step 1: Bump schema version and tighten reseed detection**

Change the constant at the top:

```ts
const SCHEMA_VERSION = 3;
```

Replace `needsReseed` so it also triggers when templates are missing or class density is too low:

```ts
const needsReseed = (database: BiioDatabase): boolean =>
  database.cubes.some((cube) => !cube.city) ||
  !Array.isArray(database.classTemplates) ||
  database.classTemplates.length < 9 ||
  database.classes.length < 13 ||
  database.classes.some((item) => !item.templateId) ||
  database.users.filter((user) => user.role === "trainer").length < 9;
```

- [ ] **Step 2: Update the imports at the top of `store.ts`**

Add the new types to the import block:

```ts
import type {
  AuditEvent,
  BiioDatabase,
  Booking,
  BookingInput,
  ClassInput,
  ClassTemplate,
  ClassTemplateInput,
  MarketCity,
  Notification,
  Reservation,
  ReservationInput,
  ScheduleSessionInput,
  TrainingClass
} from "./types";
```

- [ ] **Step 3: Add template management functions**

Append these exports at the bottom of `store.ts`:

```ts
export const createClassTemplate = (database: BiioDatabase, input: ClassTemplateInput): BiioDatabase => {
  const trainer = database.users.find((item) => item.id === input.trainerId);
  if (!trainer) return database;

  const template: ClassTemplate = {
    id: createId("template", input.title),
    trainerId: input.trainerId,
    title: input.title,
    description: input.description,
    trainingStyle: input.trainingStyle,
    durationMinutes: input.durationMinutes,
    defaultStudentPrice: input.defaultStudentPrice,
    defaultCapacity: input.defaultCapacity,
    preparationNotes: input.preparationNotes,
    createdAt: nowIso(),
    archived: false
  };

  const next: BiioDatabase = {
    ...database,
    classTemplates: [...database.classTemplates, template]
  };

  return appendAudit(next, {
    actorId: input.trainerId,
    role: "trainer",
    summary: `${trainer.name} creó la plantilla ${input.title}.`
  });
};

export const updateClassTemplate = (
  database: BiioDatabase,
  templateId: string,
  patch: Partial<Omit<ClassTemplate, "id" | "trainerId" | "createdAt" | "archived">>
): BiioDatabase => {
  const template = database.classTemplates.find((item) => item.id === templateId);
  if (!template) return database;
  const trainer = database.users.find((item) => item.id === template.trainerId);

  const next: BiioDatabase = {
    ...database,
    classTemplates: database.classTemplates.map((item) =>
      item.id === templateId ? { ...item, ...patch } : item
    )
  };

  return appendAudit(next, {
    actorId: template.trainerId,
    role: "trainer",
    summary: `${trainer?.name ?? "Trainer"} actualizó la plantilla ${template.title}.`
  });
};

export const archiveClassTemplate = (database: BiioDatabase, templateId: string): BiioDatabase => {
  const template = database.classTemplates.find((item) => item.id === templateId);
  if (!template) return database;
  const trainer = database.users.find((item) => item.id === template.trainerId);

  const next: BiioDatabase = {
    ...database,
    classTemplates: database.classTemplates.map((item) =>
      item.id === templateId ? { ...item, archived: true } : item
    )
  };

  return appendAudit(next, {
    actorId: template.trainerId,
    role: "trainer",
    summary: `${trainer?.name ?? "Trainer"} archivó la plantilla ${template.title}.`
  });
};
```

- [ ] **Step 4: Add `scheduleSessionFromTemplate`**

Append:

```ts
export const scheduleSessionFromTemplate = (database: BiioDatabase, input: ScheduleSessionInput): BiioDatabase => {
  const template = database.classTemplates.find((item) => item.id === input.templateId);
  const cube = database.cubes.find((item) => item.id === input.cubeId);
  const trainer = database.users.find((item) => item.id === input.trainerId);
  if (!template || !cube || !trainer || template.archived) return database;
  if (template.trainerId !== input.trainerId) return database;

  const booking: Booking = {
    id: createId("booking", `${input.trainerId}-${input.startTime}`),
    trainerId: input.trainerId,
    cubeId: input.cubeId,
    startTime: input.startTime,
    durationMinutes: input.durationMinutes,
    price: Math.round((cube.basePrice * input.durationMinutes) / 60),
    status: "confirmed",
    paymentStatus: "paid",
    termsAccepted: true,
    complimentaryWaiver: false,
    accessReleaseTime: new Date(new Date(input.startTime).getTime() - 60 * 60 * 1000).toISOString()
  };

  const session: TrainingClass = {
    id: createId("class", `${template.title}-${input.startTime}`),
    bookingId: booking.id,
    trainerId: input.trainerId,
    cubeId: input.cubeId,
    templateId: template.id,
    title: template.title,
    description: template.description,
    trainingStyle: template.trainingStyle,
    durationMinutes: template.durationMinutes,
    studentPrice: input.overrides?.studentPrice ?? template.defaultStudentPrice,
    capacity: Math.min(input.overrides?.capacity ?? template.defaultCapacity, cube.capacity),
    acceptedSpots: 0,
    heldSpots: 0,
    status: "published",
    preparationNotes: input.overrides?.preparationNotes ?? template.preparationNotes
  };

  let next: BiioDatabase = {
    ...database,
    bookings: [...database.bookings, booking],
    classes: [...database.classes, session]
  };

  next = appendNotification(next, {
    recipientId: input.trainerId,
    title: "Sesión programada",
    body: `${template.title} quedó publicada en ${cube.name}.`
  });

  return appendAudit(next, {
    actorId: input.trainerId,
    role: "trainer",
    summary: `${trainer.name} programó ${template.title} en ${cube.name}.`
  });
};
```

- [ ] **Step 5: Add the read-side helpers**

Append:

```ts
import { REFERENCE_TODAY, isWithinNextDays } from "../lib/dates";

export const getTrainerTemplates = (database: BiioDatabase, trainerId: string): ClassTemplate[] =>
  database.classTemplates.filter((item) => item.trainerId === trainerId && !item.archived);

export const getSessionsForTrainer = (
  database: BiioDatabase,
  trainerId: string,
  withinDays: number = 30,
  reference: string = REFERENCE_TODAY
): TrainingClass[] =>
  database.classes
    .filter((item) => item.trainerId === trainerId)
    .filter((item) => {
      const booking = database.bookings.find((b) => b.id === item.bookingId);
      return booking ? isWithinNextDays(booking.startTime, withinDays, reference) : false;
    });

export const getSessionsForCube = (
  database: BiioDatabase,
  cubeId: string,
  withinDays: number = 30,
  reference: string = REFERENCE_TODAY
): TrainingClass[] =>
  database.classes
    .filter((item) => item.cubeId === cubeId)
    .filter((item) => {
      const booking = database.bookings.find((b) => b.id === item.bookingId);
      return booking ? isWithinNextDays(booking.startTime, withinDays, reference) : false;
    });

export interface CityAggregateKpis {
  scheduledSessions: number;
  utilizationPct: number;
  cubeRevenue: number;
  pendingProofs: number;
  acceptedReservations: number;
  activeTrainers: number;
}

export interface CityAggregate {
  city: MarketCity;
  kpis: CityAggregateKpis;
  cubes: Array<{
    cubeId: string;
    cubeName: string;
    kpis: CityAggregateKpis;
  }>;
}

const computeKpis = (
  database: BiioDatabase,
  bookingFilter: (b: Booking) => boolean,
  sessionFilter: (s: TrainingClass) => boolean
): CityAggregateKpis => {
  const bookings = database.bookings.filter(bookingFilter);
  const sessions = database.classes.filter(sessionFilter);
  const sessionIds = new Set(sessions.map((item) => item.id));
  const reservations = database.reservations.filter((item) => sessionIds.has(item.classId));
  const trainers = new Set(sessions.map((item) => item.trainerId));
  const totalSlots = sessions.reduce((sum, item) => sum + item.capacity, 0);
  const acceptedSlots = sessions.reduce((sum, item) => sum + item.acceptedSpots, 0);
  return {
    scheduledSessions: sessions.length,
    utilizationPct: totalSlots === 0 ? 0 : Math.round((acceptedSlots / totalSlots) * 100),
    cubeRevenue: bookings
      .filter((item) => item.paymentStatus === "paid")
      .reduce((sum, item) => sum + item.price, 0),
    pendingProofs: reservations.filter((item) => item.status === "pending_trainer_review").length,
    acceptedReservations: reservations.filter((item) => item.status === "accepted").length,
    activeTrainers: trainers.size
  };
};

export const aggregateByCity = (database: BiioDatabase): CityAggregate[] => {
  const cities: MarketCity[] = ["Cúcuta", "Bucaramanga", "Medellín"];
  return cities.map((city) => {
    const cubeIds = new Set(
      database.cubes
        .filter((cube) => resolveCubeCity(cube.address, cube.city) === city)
        .map((cube) => cube.id)
    );
    const kpis = computeKpis(
      database,
      (booking) => cubeIds.has(booking.cubeId),
      (session) => cubeIds.has(session.cubeId)
    );
    const cubes = Array.from(cubeIds).map((cubeId) => {
      const cube = database.cubes.find((item) => item.id === cubeId);
      return {
        cubeId,
        cubeName: cube?.name ?? cubeId,
        kpis: computeKpis(
          database,
          (booking) => booking.cubeId === cubeId,
          (session) => session.cubeId === cubeId
        )
      };
    });
    return { city, kpis, cubes };
  });
};
```

Move the new `import { REFERENCE_TODAY, isWithinNextDays } from "../lib/dates";` line to the top of the file with the other imports (rather than leaving it inline). If you accidentally added it inline, cut it and place it near the existing `import { seedDatabase } from "./mockData";` line.

---

## Task 5: Update existing store tests and add new ones

**Files:**
- Modify: `src/data/store.test.ts`

- [ ] **Step 1: Replace the existing test file with the updated suite**

Replace the entire contents of `src/data/store.test.ts` with:

```ts
import { describe, expect, it } from "vitest";
import {
  acceptReservation,
  aggregateByCity,
  archiveClassTemplate,
  createClassFromBooking,
  createClassTemplate,
  createInitialDatabase,
  createReservationWithProof,
  getSessionsForCube,
  getSessionsForTrainer,
  getTrainerTemplates,
  loadDatabase,
  reserveCubeBooking,
  resolveCubeCity,
  scheduleSessionFromTemplate,
  updateClassTemplate
} from "./store";

describe("Gymty mock database flow", () => {
  it("seeds at least 4 sessions per market city across 2 cubes", () => {
    const database = createInitialDatabase();
    const cities = ["Cúcuta", "Bucaramanga", "Medellín"] as const;

    cities.forEach((city) => {
      const classes = database.classes.filter((item) => {
        const cube = database.cubes.find((cubeItem) => cubeItem.id === item.cubeId);
        return resolveCubeCity(cube?.address, cube?.city) === city;
      });

      expect(classes.length).toBeGreaterThanOrEqual(4);
    });
  });

  it("schedules 2 or 3 sessions per cube", () => {
    const database = createInitialDatabase();
    database.cubes.forEach((cube) => {
      const sessions = database.classes.filter((item) => item.cubeId === cube.id);
      expect(sessions.length).toBeGreaterThanOrEqual(2);
      expect(sessions.length).toBeLessThanOrEqual(3);
    });
  });

  it("makes Diego the trainer with sessions in two different cities", () => {
    const database = createInitialDatabase();
    const diegoSessions = database.classes.filter((item) => item.trainerId === "trainer-diego");
    const cities = new Set(
      diegoSessions
        .map((item) => database.cubes.find((cube) => cube.id === item.cubeId))
        .map((cube) => resolveCubeCity(cube?.address, cube?.city))
    );
    expect(cities.has("Cúcuta")).toBe(true);
    expect(cities.has("Bucaramanga")).toBe(true);
  });

  it("retrofits every existing class with a templateId pointing to a real template", () => {
    const database = createInitialDatabase();
    const templateIds = new Set(database.classTemplates.map((item) => item.id));
    database.classes.forEach((session) => {
      expect(session.templateId).toBeTruthy();
      expect(templateIds.has(session.templateId)).toBe(true);
    });
  });

  it("re-seeds stale local data missing templates", () => {
    const stale = createInitialDatabase();
    stale.classTemplates = [];
    window.localStorage.setItem("gymty.prototype.database", JSON.stringify(stale));
    window.localStorage.setItem("gymty.prototype.schema", "3");

    const loaded = loadDatabase();

    expect(loaded.classTemplates.length).toBeGreaterThanOrEqual(9);
  });

  it("creates a capacity hold and audit event when a student uploads proof", () => {
    let database = createInitialDatabase();
    database = createReservationWithProof(database, {
      classId: "class-functional-evening",
      studentId: "student-mariana",
      proofLabel: "comprobante-nequi-mariana.png"
    });

    const reservation = database.reservations.find((item) => item.studentId === "student-mariana");

    expect(reservation?.status).toBe("pending_trainer_review");
    expect(reservation?.capacityHold).toBe(true);
    expect(database.classes.find((item) => item.id === "class-functional-evening")?.heldSpots).toBe(2);
    expect(database.auditEvents.at(-1)?.summary).toContain("subió comprobante");
  });

  it("moves a reservation into the accepted roster when the trainer accepts proof", () => {
    let database = createInitialDatabase();
    database = createReservationWithProof(database, {
      classId: "class-functional-evening",
      studentId: "student-mariana",
      proofLabel: "comprobante-nequi-mariana.png"
    });
    database = acceptReservation(database, "reservation-student-mariana");

    const reservation = database.reservations.find((item) => item.id === "reservation-student-mariana");
    const targetClass = database.classes.find((item) => item.id === "class-functional-evening");

    expect(reservation?.status).toBe("accepted");
    expect(targetClass?.acceptedSpots).toBe(2);
    expect(targetClass?.heldSpots).toBe(1);
    expect(
      database.notifications.some(
        (item) => item.recipientId === "student-mariana" && item.title.includes("aceptada")
      )
    ).toBe(true);
  });

  it("lets a trainer book a cube and create a class from the booking (legacy path)", () => {
    let database = createInitialDatabase();
    database = reserveCubeBooking(database, {
      trainerId: "trainer-diego",
      cubeId: "cube-riviera-functional",
      startTime: "2026-05-25T17:00:00-05:00",
      durationMinutes: 60
    });
    const booking = database.bookings
      .filter((item) => item.trainerId === "trainer-diego" && item.status === "confirmed")
      .at(-1);

    expect(booking?.paymentStatus).toBe("paid");
    expect(booking?.termsAccepted).toBe(true);

    database = createClassFromBooking(database, {
      bookingId: booking?.id ?? "",
      title: "Circuito legacy",
      trainingStyle: "Funcional",
      studentPrice: 28000,
      capacity: 5
    });

    const publishedClass = database.classes.find((item) => item.title === "Circuito legacy");

    expect(publishedClass?.status).toBe("published");
    expect(publishedClass?.capacity).toBe(5);
    expect(publishedClass?.templateId).toBe("");
    expect(database.auditEvents.at(-1)?.summary).toContain("publicó una clase");
  });
});

describe("Class templates", () => {
  it("creates a template owned by the trainer with an audit event", () => {
    const database = createClassTemplate(createInitialDatabase(), {
      trainerId: "trainer-diego",
      title: "Bloque core 30",
      description: "Trabajo de core en bloques cortos.",
      trainingStyle: "Funcional",
      durationMinutes: 30,
      defaultStudentPrice: 26000,
      defaultCapacity: 5,
      preparationNotes: "Sin equipo extra."
    });

    const created = database.classTemplates.find((item) => item.title === "Bloque core 30");
    expect(created?.trainerId).toBe("trainer-diego");
    expect(created?.archived).toBe(false);
    expect(database.auditEvents.at(-1)?.summary).toContain("creó la plantilla");
  });

  it("only returns non-archived templates for the trainer", () => {
    let database = createInitialDatabase();
    const target = database.classTemplates.find((item) => item.trainerId === "trainer-diego")!;
    database = archiveClassTemplate(database, target.id);

    const visible = getTrainerTemplates(database, "trainer-diego");
    expect(visible.find((item) => item.id === target.id)).toBeUndefined();
  });

  it("snapshots template fields into a session at scheduling time", () => {
    const database = scheduleSessionFromTemplate(createInitialDatabase(), {
      trainerId: "trainer-diego",
      templateId: "template-hiit-funcional-45",
      cubeId: "cube-med-poblado",
      startTime: "2026-06-10T18:00:00-05:00",
      durationMinutes: 45
    });

    const session = database.classes.at(-1);
    expect(session?.cubeId).toBe("cube-med-poblado");
    expect(session?.title).toBe("HIIT funcional 45");
    expect(session?.studentPrice).toBe(32000);
    expect(session?.capacity).toBe(6);
    expect(database.bookings.at(-1)?.cubeId).toBe("cube-med-poblado");
  });

  it("applies per-session overrides without mutating the template", () => {
    const before = createInitialDatabase();
    const templateBefore = before.classTemplates.find((item) => item.id === "template-hiit-funcional-45")!;

    const after = scheduleSessionFromTemplate(before, {
      trainerId: "trainer-diego",
      templateId: "template-hiit-funcional-45",
      cubeId: "cube-med-poblado",
      startTime: "2026-06-11T18:00:00-05:00",
      durationMinutes: 45,
      overrides: { studentPrice: 40000, capacity: 4, preparationNotes: "Sesión privada." }
    });

    const session = after.classes.at(-1)!;
    const templateAfter = after.classTemplates.find((item) => item.id === "template-hiit-funcional-45")!;

    expect(session.studentPrice).toBe(40000);
    expect(session.capacity).toBe(4);
    expect(session.preparationNotes).toBe("Sesión privada.");
    expect(templateAfter.defaultStudentPrice).toBe(templateBefore.defaultStudentPrice);
    expect(templateAfter.defaultCapacity).toBe(templateBefore.defaultCapacity);
    expect(templateAfter.preparationNotes).toBe(templateBefore.preparationNotes);
  });

  it("does not retroactively change existing sessions when a template is updated", () => {
    const before = createInitialDatabase();
    const existingSession = before.classes.find((item) => item.templateId === "template-hiit-funcional-45")!;
    const after = updateClassTemplate(before, "template-hiit-funcional-45", {
      title: "HIIT funcional 50",
      defaultStudentPrice: 99000
    });
    const sessionAfter = after.classes.find((item) => item.id === existingSession.id)!;
    expect(sessionAfter.title).toBe(existingSession.title);
    expect(sessionAfter.studentPrice).toBe(existingSession.studentPrice);
    expect(after.classTemplates.find((item) => item.id === "template-hiit-funcional-45")?.title).toBe(
      "HIIT funcional 50"
    );
  });

  it("rejects scheduling against an archived template", () => {
    let database = createInitialDatabase();
    database = archiveClassTemplate(database, "template-hiit-funcional-45");
    const before = database.classes.length;
    database = scheduleSessionFromTemplate(database, {
      trainerId: "trainer-diego",
      templateId: "template-hiit-funcional-45",
      cubeId: "cube-med-poblado",
      startTime: "2026-06-12T18:00:00-05:00",
      durationMinutes: 45
    });
    expect(database.classes.length).toBe(before);
  });

  it("rejects scheduling when the requesting trainer does not own the template", () => {
    const before = createInitialDatabase();
    const after = scheduleSessionFromTemplate(before, {
      trainerId: "trainer-laura",
      templateId: "template-hiit-funcional-45",
      cubeId: "cube-bca-giron",
      startTime: "2026-06-13T18:00:00-05:00",
      durationMinutes: 45
    });
    expect(after.classes.length).toBe(before.classes.length);
  });
});

describe("Read-side helpers", () => {
  it("filters trainer sessions to the next 30 days from REFERENCE_TODAY", () => {
    const database = createInitialDatabase();
    const sessions = getSessionsForTrainer(database, "trainer-diego");
    expect(sessions.length).toBeGreaterThanOrEqual(1);
    sessions.forEach((session) => {
      expect(session.trainerId).toBe("trainer-diego");
    });
  });

  it("returns sessions per cube within the window", () => {
    const database = createInitialDatabase();
    const sessions = getSessionsForCube(database, "cube-riviera-functional");
    expect(sessions.length).toBeGreaterThanOrEqual(1);
    sessions.forEach((session) => {
      expect(session.cubeId).toBe("cube-riviera-functional");
    });
  });
});

describe("aggregateByCity", () => {
  it("produces KPIs for every market city and their cubes", () => {
    const aggregates = aggregateByCity(createInitialDatabase());
    expect(aggregates.map((item) => item.city)).toEqual(["Cúcuta", "Bucaramanga", "Medellín"]);
    aggregates.forEach((entry) => {
      expect(entry.cubes.length).toBeGreaterThan(0);
      entry.cubes.forEach((cube) => {
        expect(cube.kpis.scheduledSessions).toBeGreaterThanOrEqual(0);
      });
      expect(entry.kpis.scheduledSessions).toBeGreaterThanOrEqual(0);
    });
  });

  it("matches per-cube totals when summed within a city", () => {
    const aggregates = aggregateByCity(createInitialDatabase());
    aggregates.forEach((entry) => {
      const summedSessions = entry.cubes.reduce((sum, cube) => sum + cube.kpis.scheduledSessions, 0);
      expect(summedSessions).toBe(entry.kpis.scheduledSessions);
    });
  });
});
```

- [ ] **Step 2: Update `createClassFromBooking` to populate `templateId` with an empty string**

Open `src/data/store.ts` and find `createClassFromBooking`. Add `templateId: ""` to the new `TrainingClass` literal (right after `cubeId: booking.cubeId,`). This keeps the legacy path type-correct while marking it as "non-templated". This is consistent with the test `expect(publishedClass?.templateId).toBe("")` above.

```ts
const newClass: TrainingClass = {
  id: createId("class", input.title),
  bookingId: booking.id,
  trainerId: booking.trainerId,
  cubeId: booking.cubeId,
  templateId: "",
  title: input.title,
  // ...rest unchanged
};
```

- [ ] **Step 3: Run all tests**

Run: `npm test`
Expected: all tests in `src/data/store.test.ts` PASS, all tests in `src/lib/dates.test.ts` PASS. `src/App.test.tsx` may still pass at this point (we have not touched UI yet) — confirm it does.

- [ ] **Step 4: Commit the data-model + store + seed bundle**

```bash
git add src/data/types.ts src/data/store.ts src/data/mockData.ts src/data/store.test.ts
git commit -m "feat: add ClassTemplate model, schedule-from-template, and admin aggregator"
```

---

## Task 6: Add the 30-day filter to the student experience

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Import the date helper**

At the top of `src/App.tsx`, add:

```ts
import { REFERENCE_TODAY, isWithinNextDays } from "./lib/dates";
```

- [ ] **Step 2: Update `filteredClasses` inside `StudentExperience`**

Locate the `filteredClasses = database.classes.filter(...)` block in `StudentExperience`. Replace it with:

```ts
const filteredClasses = database.classes.filter((item) => {
  if (item.status !== "published") return false;
  const itemCube = database.cubes.find((cubeItem) => cubeItem.id === item.cubeId);
  const city = resolveCubeCity(itemCube?.address, itemCube?.city);
  if (city !== marketCity) return false;
  const booking = database.bookings.find((b) => b.id === item.bookingId);
  if (!booking || !isWithinNextDays(booking.startTime, 30, REFERENCE_TODAY)) return false;
  const trainer = database.users.find((user) => user.id === item.trainerId);
  const haystack = `${item.title} ${item.trainingStyle} ${itemCube?.neighborhood} ${itemCube?.name} ${trainer?.name ?? ""}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
});
```

- [ ] **Step 3: Update the empty-state copy**

In the empty list paragraph, change the text so it reflects the 30-day window:

```tsx
<p className="empty-list muted">No hay clases en {marketCity} en los próximos 30 días con ese criterio de búsqueda.</p>
```

- [ ] **Step 4: Run tests**

Run: `npm test`
Expected: all PASS. The seed sessions span 2026-05-24 → 2026-06-05, all within 30 days of `REFERENCE_TODAY = 2026-05-25`, so the student feed remains populated.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx
git commit -m "feat: scope student class feed to the next 30 days"
```

---

## Task 7: Refactor `TrainerExperience` into catalog + schedule form

This is the largest UI task. We add three responsibilities to the trainer workspace: a template catalog with edit/archive/schedule actions, a session schedule form, and an upcoming-sessions list. The proofs list and day-of checklist are preserved.

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Extend the icon import line**

At the top of `src/App.tsx`, extend the lucide-react import to add the icons used in this task. Edit the existing import block so it ends like this (keep all existing icons; add `Archive`, `Edit3`, `MapPin` is already there, `Plus`, `Repeat`):

```ts
import {
  Activity,
  AlertTriangle,
  Archive,
  BadgeCheck,
  Bell,
  CalendarDays,
  Check,
  Clock,
  Database,
  Dumbbell,
  Edit3,
  FileUp,
  Flame,
  Gauge,
  Heart,
  KeyRound,
  MapPin,
  Menu,
  Plus,
  RefreshCcw,
  Repeat,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  UserCheck,
  UserCircle,
  Users,
  X
} from "lucide-react";
```

- [ ] **Step 2: Extend the store imports**

Edit the existing import from `./data/store`:

```ts
import {
  acceptReservation,
  aggregateByCity,
  archiveClassTemplate,
  createClassFromBooking,
  createClassTemplate,
  createReservationWithProof,
  getSessionsForTrainer,
  getTrainerTemplates,
  loadDatabase,
  rejectReservation,
  requestReservationCorrection,
  reserveCubeBooking,
  resetDatabase,
  resolveCubeCity,
  saveDatabase,
  scheduleSessionFromTemplate,
  updateClassTemplate
} from "./data/store";
```

(`aggregateByCity` is for Task 8 but landing the import here in one go avoids a second edit.)

Also import the date helper if it isn't already imported from Task 6:

```ts
import { REFERENCE_TODAY, isWithinNextDays } from "./lib/dates";
```

- [ ] **Step 3: Replace the `TrainerExperience` function**

Find the existing `function TrainerExperience(...)` declaration and replace the **entire function body** (everything from the `function TrainerExperience` line to its closing `}`) with the implementation below.

```tsx
function TrainerExperience({
  database,
  updateDatabase
}: {
  database: BiioDatabase;
  updateDatabase: (database: BiioDatabase) => void;
}) {
  const trainer = database.users.find((item) => item.id === "trainer-diego")!;
  const profile = database.trainers.find((item) => item.userId === trainer.id)!;

  const templates = getTrainerTemplates(database, trainer.id);
  const upcoming = getSessionsForTrainer(database, trainer.id, 30, REFERENCE_TODAY)
    .map((session) => {
      const booking = database.bookings.find((item) => item.id === session.bookingId);
      const cube = database.cubes.find((item) => item.id === session.cubeId);
      return { session, booking, cube };
    })
    .filter((row) => row.booking)
    .sort((a, b) => new Date(a.booking!.startTime).getTime() - new Date(b.booking!.startTime).getTime());

  const sessionIdsForTrainer = new Set(database.classes.filter((item) => item.trainerId === trainer.id).map((item) => item.id));
  const pendingReservations = database.reservations.filter(
    (item) =>
      sessionIdsForTrainer.has(item.classId) &&
      (item.status === "pending_trainer_review" || item.status === "correction_requested")
  );

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleTemplateId, setScheduleTemplateId] = useState<string>(templates[0]?.id ?? "");
  const [scheduleCubeId, setScheduleCubeId] = useState<string>(database.cubes[0]?.id ?? "");
  const [scheduleDate, setScheduleDate] = useState<string>("2026-05-26");
  const [scheduleTime, setScheduleTime] = useState<string>("18:00");
  const [scheduleDuration, setScheduleDuration] = useState<number>(45);
  const [overridePrice, setOverridePrice] = useState<string>("");
  const [overrideCapacity, setOverrideCapacity] = useState<string>("");
  const [overrideNotes, setOverrideNotes] = useState<string>("");
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);

  const usageByTemplate = new Map<string, { sessions: number; cities: Set<string> }>();
  database.classes.forEach((session) => {
    const cube = database.cubes.find((item) => item.id === session.cubeId);
    const city = resolveCubeCity(cube?.address, cube?.city);
    const existing = usageByTemplate.get(session.templateId) ?? { sessions: 0, cities: new Set<string>() };
    existing.sessions += 1;
    if (city) existing.cities.add(city);
    usageByTemplate.set(session.templateId, existing);
  });

  const submitSchedule = () => {
    if (!scheduleTemplateId || !scheduleCubeId) return;
    const startTime = `${scheduleDate}T${scheduleTime}:00-05:00`;
    const overrides: {
      studentPrice?: number;
      capacity?: number;
      preparationNotes?: string;
    } = {};
    if (overridePrice) overrides.studentPrice = Number(overridePrice);
    if (overrideCapacity) overrides.capacity = Number(overrideCapacity);
    if (overrideNotes) overrides.preparationNotes = overrideNotes;
    updateDatabase(
      scheduleSessionFromTemplate(database, {
        trainerId: trainer.id,
        templateId: scheduleTemplateId,
        cubeId: scheduleCubeId,
        startTime,
        durationMinutes: scheduleDuration,
        overrides: Object.keys(overrides).length ? overrides : undefined
      })
    );
    setScheduleOpen(false);
    setOverridePrice("");
    setOverrideCapacity("");
    setOverrideNotes("");
  };

  return (
    <div className="experience-grid trainer-grid">
      <section className="panel wide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Trainer</p>
            <h2>Mis clases y próximas sesiones.</h2>
          </div>
          <span className="status-chip success">
            <BadgeCheck size={14} /> {profile.membershipStatus === "member" ? "Miembro activo" : "No miembro"}
          </span>
        </div>

        <div className="template-catalog">
          <div className="template-catalog-heading">
            <h3>Mis clases</h3>
            <button className="primary-button" onClick={() => setScheduleOpen((open) => !open)}>
              <Plus size={16} /> Programar sesión
            </button>
          </div>
          {templates.length === 0 && <p className="muted">Aún no tienes clases creadas.</p>}
          <div className="template-grid">
            {templates.map((template) => {
              const usage = usageByTemplate.get(template.id) ?? { sessions: 0, cities: new Set<string>() };
              const isEditing = editingTemplateId === template.id;
              return (
                <div className="template-card" key={template.id}>
                  <div className="template-card-header">
                    <strong>{template.title}</strong>
                    <span className="status-chip amber">{template.trainingStyle}</span>
                  </div>
                  <p className="muted">{template.description}</p>
                  <div className="template-card-meta">
                    <span>{money(template.defaultStudentPrice)}</span>
                    <span>· cap {template.defaultCapacity}</span>
                    <span>· {template.durationMinutes} min</span>
                  </div>
                  <div className="template-card-usage">
                    <Repeat size={14} />
                    <span>
                      {usage.sessions} {usage.sessions === 1 ? "sesión" : "sesiones"}
                      {usage.cities.size > 0 ? ` · ${Array.from(usage.cities).join(", ")}` : ""}
                    </span>
                  </div>
                  <div className="template-card-actions">
                    <button
                      onClick={() => {
                        setScheduleTemplateId(template.id);
                        setScheduleOpen(true);
                      }}
                    >
                      <CalendarDays size={14} /> Programar
                    </button>
                    <button onClick={() => setEditingTemplateId(isEditing ? null : template.id)}>
                      <Edit3 size={14} /> {isEditing ? "Cerrar" : "Editar"}
                    </button>
                    <button
                      className="danger-menu-item"
                      onClick={() => updateDatabase(archiveClassTemplate(database, template.id))}
                    >
                      <Archive size={14} /> Archivar
                    </button>
                  </div>
                  {isEditing && (
                    <TemplateEditor
                      template={template}
                      onSave={(patch) => {
                        updateDatabase(updateClassTemplate(database, template.id, patch));
                        setEditingTemplateId(null);
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {scheduleOpen && (
          <div className="schedule-form">
            <h3>Programar nueva sesión</h3>

            <fieldset>
              <legend>Plantilla</legend>
              <select
                aria-label="Seleccionar plantilla"
                value={scheduleTemplateId}
                onChange={(event) => setScheduleTemplateId(event.target.value)}
              >
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.title}
                  </option>
                ))}
              </select>
              <NewTemplateInline
                onCreate={(input) => {
                  const next = createClassTemplate(database, { ...input, trainerId: trainer.id });
                  updateDatabase(next);
                  const created = next.classTemplates.at(-1);
                  if (created) setScheduleTemplateId(created.id);
                }}
              />
            </fieldset>

            <fieldset>
              <legend>Cubo</legend>
              <select
                aria-label="Seleccionar cubo"
                value={scheduleCubeId}
                onChange={(event) => setScheduleCubeId(event.target.value)}
              >
                {(["Cúcuta", "Bucaramanga", "Medellín"] as const).map((city) => (
                  <optgroup key={city} label={city}>
                    {database.cubes
                      .filter((cube) => resolveCubeCity(cube.address, cube.city) === city)
                      .map((cube) => (
                        <option key={cube.id} value={cube.id}>
                          {cube.name} · {cube.neighborhood} · {money(cube.basePrice)}/h
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </fieldset>

            <fieldset>
              <legend>Fecha y hora</legend>
              <input
                type="date"
                aria-label="Fecha"
                value={scheduleDate}
                onChange={(event) => setScheduleDate(event.target.value)}
              />
              <input
                type="time"
                aria-label="Hora"
                value={scheduleTime}
                onChange={(event) => setScheduleTime(event.target.value)}
              />
              <input
                type="number"
                min={15}
                max={180}
                step={5}
                aria-label="Duración (minutos)"
                value={scheduleDuration}
                onChange={(event) => setScheduleDuration(Number(event.target.value))}
              />
            </fieldset>

            <fieldset>
              <legend>Ajustes opcionales</legend>
              <input
                type="number"
                placeholder="Precio alumno (opcional)"
                aria-label="Precio override"
                value={overridePrice}
                onChange={(event) => setOverridePrice(event.target.value)}
              />
              <input
                type="number"
                placeholder="Capacidad (opcional)"
                aria-label="Capacidad override"
                value={overrideCapacity}
                onChange={(event) => setOverrideCapacity(event.target.value)}
              />
              <input
                type="text"
                placeholder="Notas para esta sesión (opcional)"
                aria-label="Notas override"
                value={overrideNotes}
                onChange={(event) => setOverrideNotes(event.target.value)}
              />
            </fieldset>

            <div className="schedule-actions">
              <button className="primary-button" onClick={submitSchedule}>
                <Check size={16} /> Programar
              </button>
              <button onClick={() => setScheduleOpen(false)}>Cancelar</button>
            </div>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Próximas sesiones</p>
            <h2>30 días</h2>
          </div>
        </div>
        <div className="upcoming-list">
          {upcoming.length === 0 && <p className="muted">No tienes sesiones en los próximos 30 días.</p>}
          {upcoming.map(({ session, booking, cube }) => {
            const city = resolveCubeCity(cube?.address, cube?.city);
            return (
              <div className="upcoming-row" key={session.id}>
                <div>
                  <strong>{session.title}</strong>
                  <span>
                    {cube?.name} · {city} · {new Date(booking!.startTime).toLocaleString("es-CO")}
                  </span>
                </div>
                <b>
                  {session.acceptedSpots}/{session.capacity}
                </b>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Validación</p>
            <h2>Comprobantes</h2>
          </div>
        </div>
        <div className="reservation-list">
          {pendingReservations.length === 0 && <p className="muted">No hay comprobantes pendientes.</p>}
          {pendingReservations.map((reservation) => {
            const student = database.users.find((item) => item.id === reservation.studentId);
            const klass = database.classes.find((item) => item.id === reservation.classId);
            return (
              <div className="reservation-row" key={reservation.id}>
                <div>
                  <strong>{student?.name ?? "Alumno demo"}</strong>
                  <span>
                    {klass?.title} · {statusLabels[reservation.status]}
                  </span>
                  <small>{reservation.proofLabel}</small>
                </div>
                <div className="button-row">
                  <button onClick={() => updateDatabase(acceptReservation(database, reservation.id))}>
                    <Check size={15} />
                  </button>
                  <button onClick={() => updateDatabase(requestReservationCorrection(database, reservation.id))}>
                    <AlertTriangle size={15} />
                  </button>
                  <button onClick={() => updateDatabase(rejectReservation(database, reservation.id))}>
                    <X size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel full">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Día de clase</p>
            <h2>Checklist de reset y roster</h2>
          </div>
        </div>
        <div className="checklist-grid">
          {["Guardar bandas y mats", "Revisar pesas libres", "Apagar sonido", "Reportar daño", "Cerrar inscripción"].map(
            (item) => (
              <label className="check-item" key={item}>
                <input type="checkbox" /> {item}
              </label>
            )
          )}
        </div>
      </section>
    </div>
  );
}

function TemplateEditor({
  template,
  onSave
}: {
  template: import("./data/types").ClassTemplate;
  onSave: (patch: Partial<Omit<import("./data/types").ClassTemplate, "id" | "trainerId" | "createdAt" | "archived">>) => void;
}) {
  const [title, setTitle] = useState(template.title);
  const [description, setDescription] = useState(template.description);
  const [style, setStyle] = useState(template.trainingStyle);
  const [duration, setDuration] = useState(template.durationMinutes);
  const [price, setPrice] = useState(template.defaultStudentPrice);
  const [capacity, setCapacity] = useState(template.defaultCapacity);
  const [notes, setNotes] = useState(template.preparationNotes);

  return (
    <div className="template-editor">
      <label>
        Título
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label>
        Descripción
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} />
      </label>
      <label>
        Estilo
        <input value={style} onChange={(event) => setStyle(event.target.value)} />
      </label>
      <label>
        Duración (min)
        <input type="number" value={duration} onChange={(event) => setDuration(Number(event.target.value))} />
      </label>
      <label>
        Precio alumno
        <input type="number" value={price} onChange={(event) => setPrice(Number(event.target.value))} />
      </label>
      <label>
        Capacidad
        <input type="number" value={capacity} onChange={(event) => setCapacity(Number(event.target.value))} />
      </label>
      <label>
        Notas
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
      </label>
      <button
        className="primary-button"
        onClick={() =>
          onSave({
            title,
            description,
            trainingStyle: style,
            durationMinutes: duration,
            defaultStudentPrice: price,
            defaultCapacity: capacity,
            preparationNotes: notes
          })
        }
      >
        Guardar plantilla
      </button>
    </div>
  );
}

function NewTemplateInline({
  onCreate
}: {
  onCreate: (input: Omit<import("./data/types").ClassTemplateInput, "trainerId">) => void;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [style, setStyle] = useState("Funcional");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(45);
  const [price, setPrice] = useState(30000);
  const [capacity, setCapacity] = useState(6);
  const [notes, setNotes] = useState("");

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="inline-add">
        <Plus size={14} /> Nueva plantilla
      </button>
    );
  }

  return (
    <div className="new-template-inline">
      <input placeholder="Título" value={title} onChange={(event) => setTitle(event.target.value)} />
      <input placeholder="Estilo" value={style} onChange={(event) => setStyle(event.target.value)} />
      <textarea placeholder="Descripción" value={description} onChange={(event) => setDescription(event.target.value)} />
      <input type="number" value={duration} onChange={(event) => setDuration(Number(event.target.value))} aria-label="Duración" />
      <input type="number" value={price} onChange={(event) => setPrice(Number(event.target.value))} aria-label="Precio" />
      <input type="number" value={capacity} onChange={(event) => setCapacity(Number(event.target.value))} aria-label="Capacidad" />
      <textarea placeholder="Notas" value={notes} onChange={(event) => setNotes(event.target.value)} />
      <button
        className="primary-button"
        disabled={!title}
        onClick={() => {
          onCreate({
            title,
            description,
            trainingStyle: style,
            durationMinutes: duration,
            defaultStudentPrice: price,
            defaultCapacity: capacity,
            preparationNotes: notes
          });
          setOpen(false);
          setTitle("");
          setDescription("");
          setNotes("");
        }}
      >
        Crear y usar
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Run tests**

Run: `npm test`
Expected: store + dates tests still PASS. App tests may fail because the trainer two-button flow ("Reservar y pagar" / "Publicar clase") no longer exists. We update App tests in Task 9.

If the store/dates tests pass and only App tests fail with the expected messages, proceed.

- [ ] **Step 5: Run the dev server and visually verify the trainer workspace**

Run in one terminal: `npm run dev`
Open: `http://127.0.0.1:5173/` → "Entrar como trainer".

Verify:
- "Mis clases" shows 2 template cards (HIIT funcional 45, Potencia urbana).
- HIIT funcional 45 card shows "2 sesiones · Cúcuta, Bucaramanga".
- Clicking "Programar" on a card opens the schedule form with that template preselected.
- Submitting the form creates a new row in "Próximas sesiones".
- Editing a template and saving does not change the title of past upcoming-sessions rows.

Stop the dev server (Ctrl-C) once verified.

- [ ] **Step 6: Commit**

```bash
git add src/App.tsx
git commit -m "feat: trainer workspace with class catalog and schedule-from-template flow"
```

---

## Task 8: Rebuild `AdminExperience` with city + cube drill-down

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace the `AdminExperience` function**

Find `function AdminExperience(...)` and replace the **entire function body** with:

```tsx
function AdminExperience({ database }: { database: BiioDatabase }) {
  const [scope, setScope] = useState<"all" | MarketCity>("all");
  const [cubeFilter, setCubeFilter] = useState<string | null>(null);

  const aggregates = aggregateByCity(database);
  const scopeAggregates = scope === "all" ? aggregates : aggregates.filter((item) => item.city === scope);

  const sessionsInScope = database.classes.filter((session) => {
    const cube = database.cubes.find((item) => item.id === session.cubeId);
    const city = resolveCubeCity(cube?.address, cube?.city);
    if (scope !== "all" && city !== scope) return false;
    if (cubeFilter && session.cubeId !== cubeFilter) return false;
    return true;
  });
  const sessionIdsInScope = new Set(sessionsInScope.map((item) => item.id));

  const reservationsInScope = database.reservations.filter((item) => sessionIdsInScope.has(item.classId));

  const templatesInScope = database.classTemplates.filter((template) =>
    sessionsInScope.some((session) => session.templateId === template.id)
  );

  const trainersInScope = database.users
    .filter((user) => user.role === "trainer")
    .filter((user) => sessionsInScope.some((session) => session.trainerId === user.id));

  const totalKpis = scopeAggregates.reduce(
    (acc, entry) => {
      acc.scheduledSessions += entry.kpis.scheduledSessions;
      acc.cubeRevenue += entry.kpis.cubeRevenue;
      acc.pendingProofs += entry.kpis.pendingProofs;
      acc.acceptedReservations += entry.kpis.acceptedReservations;
      acc.activeTrainers = Math.max(acc.activeTrainers, entry.kpis.activeTrainers);
      acc.utilizationDenom += 1;
      acc.utilizationSum += entry.kpis.utilizationPct;
      return acc;
    },
    {
      scheduledSessions: 0,
      cubeRevenue: 0,
      pendingProofs: 0,
      acceptedReservations: 0,
      activeTrainers: 0,
      utilizationDenom: 0,
      utilizationSum: 0
    }
  );
  const utilization = totalKpis.utilizationDenom === 0 ? 0 : Math.round(totalKpis.utilizationSum / totalKpis.utilizationDenom);

  return (
    <div className="admin-layout">
      <section className="panel wide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Admin Gymty</p>
            <h2>Consola operativa por ciudad y cubo.</h2>
          </div>
          <span className="status-chip orange">
            <Database size={14} /> Mock DB
          </span>
        </div>

        <div className="city-tabs">
          {(["all", "Cúcuta", "Bucaramanga", "Medellín"] as const).map((value) => (
            <button
              key={value}
              className={`city-tab ${scope === value ? "active" : ""}`}
              onClick={() => {
                setScope(value);
                setCubeFilter(null);
              }}
            >
              {value === "all" ? "Todas" : value}
            </button>
          ))}
        </div>

        <div className="metric-strip">
          <Metric icon={<Gauge size={18} />} label="Utilización" value={`${utilization}%`} />
          <Metric icon={<Activity size={18} />} label="Ingresos cubo" value={money(totalKpis.cubeRevenue)} />
          <Metric icon={<FileUp size={18} />} label="Comprobantes" value={`${totalKpis.pendingProofs} pendientes`} />
          <Metric icon={<UserCheck size={18} />} label="Aceptados" value={`${totalKpis.acceptedReservations} alumnos`} />
          <Metric icon={<CalendarDays size={18} />} label="Sesiones" value={`${totalKpis.scheduledSessions} programadas`} />
        </div>
      </section>

      {scope !== "all" && (
        <section className="panel wide">
          <h2>Cubos en {scope}</h2>
          <div className="cube-card-grid">
            {scopeAggregates[0]?.cubes.map((entry) => (
              <button
                key={entry.cubeId}
                className={`cube-card ${cubeFilter === entry.cubeId ? "selected" : ""}`}
                onClick={() => setCubeFilter(cubeFilter === entry.cubeId ? null : entry.cubeId)}
              >
                <strong>{entry.cubeName}</strong>
                <span>
                  <CalendarDays size={14} /> {entry.kpis.scheduledSessions} sesiones
                </span>
                <span>
                  <Gauge size={14} /> {entry.kpis.utilizationPct}% ocupación
                </span>
                <span>
                  <Activity size={14} /> {money(entry.kpis.cubeRevenue)}
                </span>
                <span>
                  <FileUp size={14} /> {entry.kpis.pendingProofs} comprobantes
                </span>
              </button>
            ))}
          </div>
          {cubeFilter && (
            <button className="inline-add" onClick={() => setCubeFilter(null)}>
              <X size={14} /> Limpiar filtro de cubo
            </button>
          )}
        </section>
      )}

      <section className="panel">
        <h2>Trainers</h2>
        <div className="admin-table">
          {trainersInScope.length === 0 && <p className="muted">Sin trainers en este filtro.</p>}
          {trainersInScope.map((trainer) => {
            const profile = database.trainers.find((item) => item.userId === trainer.id);
            const trainerSessions = sessionsInScope.filter((session) => session.trainerId === trainer.id);
            const trainerTemplates = database.classTemplates.filter((item) => item.trainerId === trainer.id);
            const accepted = reservationsInScope.filter(
              (item) => trainerSessions.some((session) => session.id === item.classId) && item.status === "accepted"
            ).length;
            return (
              <div className="table-row" key={trainer.id}>
                <b>{trainer.name}</b>
                <span>{trainerTemplates.length} plantillas</span>
                <span>{trainerSessions.length} sesiones</span>
                <span>{accepted} aceptados</span>
                <strong>★ {profile?.rating ?? "—"}</strong>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <h2>Plantillas</h2>
        <div className="admin-table">
          {templatesInScope.length === 0 && <p className="muted">Sin plantillas en este filtro.</p>}
          {templatesInScope.map((template) => {
            const owner = database.users.find((item) => item.id === template.trainerId);
            const templateSessions = sessionsInScope.filter((item) => item.templateId === template.id);
            const cubesUsed = new Set(templateSessions.map((item) => item.cubeId)).size;
            const students = reservationsInScope.filter((item) =>
              templateSessions.some((session) => session.id === item.classId)
            ).length;
            const avgPrice =
              templateSessions.length === 0
                ? template.defaultStudentPrice
                : Math.round(
                    templateSessions.reduce((sum, item) => sum + item.studentPrice, 0) / templateSessions.length
                  );
            return (
              <div className="table-row" key={template.id}>
                <b>{template.title}</b>
                <span>{owner?.name}</span>
                <span>{templateSessions.length} sesiones</span>
                <span>{cubesUsed} cubos</span>
                <span>{students} alumnos</span>
                <strong>{money(avgPrice)}</strong>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <h2>Sesiones</h2>
        <div className="admin-table">
          {sessionsInScope.length === 0 && <p className="muted">Sin sesiones en este filtro.</p>}
          {sessionsInScope.map((session) => {
            const cube = database.cubes.find((item) => item.id === session.cubeId);
            const trainer = database.users.find((item) => item.id === session.trainerId);
            const booking = database.bookings.find((item) => item.id === session.bookingId);
            return (
              <div className="table-row" key={session.id}>
                <b>{session.title}</b>
                <span>{booking ? new Date(booking.startTime).toLocaleString("es-CO") : "—"}</span>
                <span>{cube?.name}</span>
                <span>{trainer?.name}</span>
                <span>
                  {session.acceptedSpots}/{session.capacity}
                </span>
                <strong>{money(session.studentPrice)}</strong>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <h2>Reservas / Alumnos</h2>
        <div className="admin-table">
          {reservationsInScope.length === 0 && <p className="muted">Sin reservas en este filtro.</p>}
          {reservationsInScope.map((reservation) => {
            const student = database.users.find((item) => item.id === reservation.studentId);
            const session = database.classes.find((item) => item.id === reservation.classId);
            const cube = database.cubes.find((item) => item.id === session?.cubeId);
            const trainer = database.users.find((item) => item.id === session?.trainerId);
            return (
              <div className="table-row" key={reservation.id}>
                <b>{student?.name}</b>
                <span>{session?.title}</span>
                <span>{trainer?.name}</span>
                <span>{cube?.name}</span>
                <span>{statusLabels[reservation.status]}</span>
                <small>{reservation.proofLabel}</small>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel full">
        <h2>Auditoría</h2>
        <div className="timeline">
          {[...database.auditEvents].reverse().map((event) => (
            <div className="timeline-item" key={event.id}>
              <span>{event.role}</span>
              <strong>{event.summary}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 2: Run tests**

Run: `npm test`
Expected: store + dates tests still PASS; the only failures should be the App tests we'll update in Task 9.

- [ ] **Step 3: Run the dev server and visually verify**

Run: `npm run dev`
Open: `http://127.0.0.1:5173/` → "Entrar como admin".

Verify:
- City tabs: Todas / Cúcuta / Bucaramanga / Medellín. Clicking a city updates all KPIs.
- Clicking a cube card pins the four tables to that cube only; "Limpiar filtro de cubo" clears.
- The "Plantillas" table shows the HIIT funcional 45 row with **2 sesiones · 2 cubos** when scope is Todas.
- Reservation row for Mariana Torres appears when scope is Todas (she is in `class-functional-evening`, Cúcuta).

Stop the dev server.

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat: admin console with city + cube drill-down and four cross-entity tables"
```

---

## Task 9: Update App tests for the new trainer/admin UI

**Files:**
- Modify: `src/App.test.tsx`

The existing App tests do not assert on the old `Reservar y pagar` / `Publicar clase` buttons, so they should keep passing. We add two new smoke tests to lock in the new surfaces.

- [ ] **Step 1: Append new tests at the end of the file**

Append to `src/App.test.tsx`:

```ts
describe("trainer class catalog", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("lists Diego's class templates with reuse across two cities", () => {
    render(<App />);

    fireEvent.click(screen.getByText("Entrar como trainer").closest("button")!);

    expect(screen.getByRole("heading", { name: "Mis clases" })).toBeInTheDocument();
    expect(screen.getByText("HIIT funcional 45")).toBeInTheDocument();
    expect(screen.getByText("Potencia urbana")).toBeInTheDocument();

    const hiitCard = screen.getByText("HIIT funcional 45").closest(".template-card");
    expect(hiitCard).not.toBeNull();
    expect(hiitCard!.textContent).toMatch(/Cúcuta/);
    expect(hiitCard!.textContent).toMatch(/Bucaramanga/);
  });

  it("opens the schedule form when 'Programar sesión' is clicked", () => {
    render(<App />);
    fireEvent.click(screen.getByText("Entrar como trainer").closest("button")!);

    fireEvent.click(screen.getByRole("button", { name: /Programar sesión/i }));

    expect(screen.getByRole("heading", { name: "Programar nueva sesión" })).toBeInTheDocument();
    expect(screen.getByLabelText("Seleccionar plantilla")).toBeInTheDocument();
    expect(screen.getByLabelText("Seleccionar cubo")).toBeInTheDocument();
  });
});

describe("admin city drill-down", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders city tabs and switches scope on click", () => {
    render(<App />);
    fireEvent.click(screen.getByText("Entrar como admin").closest("button")!);

    expect(screen.getByRole("button", { name: "Todas" })).toBeInTheDocument();
    const cucuta = screen.getByRole("button", { name: "Cúcuta" });
    fireEvent.click(cucuta);

    expect(cucuta.className).toContain("active");
    expect(screen.getByRole("heading", { name: /Cubos en Cúcuta/ })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests**

Run: `npm test`
Expected: all PASS (existing + 3 new tests in `App.test.tsx`).

- [ ] **Step 3: Commit**

```bash
git add src/App.test.tsx
git commit -m "test: cover trainer catalog and admin city drill-down"
```

---

## Task 10: Add CSS for new components

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Append the new style block at the end of `src/styles.css`**

```css
/* Trainer template catalog */
.template-catalog { margin-top: 16px; }
.template-catalog-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.template-catalog-heading h3 { margin: 0; font-size: 17px; }

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
}
.template-card {
  background: var(--surface-alt, #fff7ed);
  border: 1px solid var(--border, #f3d4ad);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.template-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.template-card-meta {
  display: flex;
  gap: 6px;
  font-size: 12px;
  color: #6b4a1d;
}
.template-card-usage {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #b45309;
}
.template-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.template-card-actions button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  font-size: 12px;
  border-radius: 999px;
  border: 1px solid #f3d4ad;
  background: #fff;
}
.template-card-actions .danger-menu-item { color: #b91c1c; border-color: #fecaca; }

.template-editor {
  display: grid;
  gap: 8px;
  margin-top: 8px;
  padding: 12px;
  border-radius: 12px;
  background: #fff;
  border: 1px dashed #f3d4ad;
}
.template-editor label {
  display: flex;
  flex-direction: column;
  font-size: 12px;
  gap: 4px;
}

/* Schedule session form */
.schedule-form {
  margin-top: 18px;
  padding: 16px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.schedule-form fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #fde68a;
  border-radius: 10px;
  background: #fff;
}
.schedule-form legend {
  padding: 0 6px;
  font-size: 12px;
  color: #92400e;
}
.schedule-form input, .schedule-form select, .schedule-form textarea {
  padding: 6px 8px;
  font-size: 13px;
  border-radius: 8px;
  border: 1px solid #fde68a;
  background: #fff;
}
.schedule-actions {
  display: flex;
  gap: 8px;
}
.inline-add {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  border: 1px dashed #b45309;
  color: #b45309;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
}
.new-template-inline {
  display: grid;
  gap: 6px;
  width: 100%;
  padding: 8px;
  background: #fff7ed;
  border-radius: 10px;
}

/* Trainer upcoming sessions */
.upcoming-list { display: flex; flex-direction: column; gap: 8px; }
.upcoming-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #fde68a;
  border-radius: 10px;
}
.upcoming-row span { display: block; font-size: 12px; color: #78350f; }

/* Admin city + cube cards */
.city-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0 12px;
}
.city-tab {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #f3d4ad;
  background: #fff;
  font-size: 13px;
}
.city-tab.active {
  background: #b45309;
  color: #fff;
  border-color: #b45309;
}

.cube-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
  margin-top: 8px;
}
.cube-card {
  background: #fff;
  border: 1px solid #f3d4ad;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
}
.cube-card.selected {
  border-color: #b45309;
  box-shadow: 0 0 0 2px #fde68a inset;
}
.cube-card span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #78350f;
}
```

- [ ] **Step 2: Run tests**

Run: `npm test`
Expected: all PASS.

- [ ] **Step 3: Visual check**

Run: `npm run dev` and click through Trainer (catalog cards, schedule form open/close, editor expand) and Admin (city tabs, cube cards selected state). Stop the server.

- [ ] **Step 4: Commit**

```bash
git add src/styles.css
git commit -m "style: template cards, schedule form, admin city tabs and cube cards"
```

---

## Task 11: Final verification

- [ ] **Step 1: Full test run**

Run: `npm test`
Expected: all PASS — `dates.test.ts`, `store.test.ts`, `App.test.tsx`.

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: clean TypeScript build, no errors. Vite emits the production bundle to `dist/`.

- [ ] **Step 3: Final dev-server smoke**

Run: `npm run dev`
Walk through all three roles end-to-end:
- Landing → Entrar como alumno → choose Cúcuta → see at least 4 classes within 30 days → select a class → "Subir comprobante" → status chip turns "Pendiente trainer".
- Switch to Trainer (user menu) → see catalog and the new pending comprobante in "Comprobantes" → accept → success chip.
- Switch to Admin → "Cúcuta" → cube card filter → see the just-completed reservation in "Reservas / Alumnos".

Stop the server.

- [ ] **Step 4: Show the final git log**

Run: `git log --oneline 951f8a9..HEAD`
Expected output (approximate; commit hashes will differ):

```
xxxxxxx style: template cards, schedule form, admin city tabs and cube cards
xxxxxxx test: cover trainer catalog and admin city drill-down
xxxxxxx feat: admin console with city + cube drill-down and four cross-entity tables
xxxxxxx feat: trainer workspace with class catalog and schedule-from-template flow
xxxxxxx feat: scope student class feed to the next 30 days
xxxxxxx feat: add ClassTemplate model, schedule-from-template, and admin aggregator
xxxxxxx feat: add REFERENCE_TODAY anchor and isWithinNextDays helper
```

If the log matches the shape above and `npm test` + `npm run build` both pass, the plan is complete.

---

## Self-review

- Spec §4 (data model) → Task 2 (types) + Task 3 (seed).
- Spec §4.5 (Diego cross-city, 2–3 sessions per cube) → Task 3 Steps 3–4 + Task 5 assertions.
- Spec §5 (store changes) → Task 4 + helpers and Task 1 (date helper).
- Spec §6 (trainer experience) → Task 7.
- Spec §7 (student 30-day window) → Task 6.
- Spec §8 (admin city drill-down + 4 tables) → Task 8.
- Spec §10 (tests) → Tasks 5 + 9 cover all stated cases (template create, snapshot independence, override isolation, archive, schedule rejection, per-city counts, Diego cross-city, per-cube density, KPI sum-consistency).
- No "TBD"/"TODO" placeholders; every code block is complete.
- Function names and import lists in Task 7 (`scheduleSessionFromTemplate`, `createClassTemplate`, `updateClassTemplate`, `archiveClassTemplate`, `getTrainerTemplates`, `getSessionsForTrainer`) match the exports defined in Task 4.
- `ClassTemplate` field names used in Task 7's `TemplateEditor` and `NewTemplateInline` (`defaultStudentPrice`, `defaultCapacity`, `preparationNotes`, `trainingStyle`, `durationMinutes`) match the type defined in Task 2.
- The `templateId: ""` shim on the legacy `createClassFromBooking` path (Task 5 Step 2) is required for the type to compile and is asserted in the legacy-path test.
