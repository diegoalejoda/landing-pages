# Biio Frontend Prototype Design

## Goal

Build a frontend-only Biio prototype that demonstrates the end-to-end experience for students, trainers, and admins using synthetic data and local mock persistence.

## Approved Visual Direction

The prototype uses an active orange/amber accent direction instead of the earlier green direction. Orange is used for primary actions, amber for active status and fitness energy, dark ink for operational clarity, and green only for success states such as accepted, paid, and confirmed.

The design borrows product patterns from the referenced ClassPass redesign article without copying it: location-first discovery, clear filters, important class details near the top, favorites, and disclosure-style policy/details areas.

## Scope

The prototype includes three role experiences:

- Student: browse classes, inspect trainer/cube details, reserve, upload payment proof, track status, review after attendance.
- Trainer: book a cube, simulate payment to Biio, publish a class, validate student proof, manage roster, view access/reset information.
- Admin: inspect metrics, bookings, classes, rosters, payment logs, audit events, trainer state, incidents, and quality signals.

Authentication and payment gateway integration are simulated. State is stored in a mock frontend database with localStorage persistence so actions in one role are visible in the others.

## Architecture

The prototype is a Vite React TypeScript app. Domain data and state transitions live in focused mock database modules under `src/data`. UI screens consume the same database actions through React state, so the frontend behaves like a real system without a backend.

Core entities:

- Users.
- Cubes.
- Bookings.
- Classes.
- Reservations.
- Payment proofs.
- Notifications.
- Reviews.
- Incidents.
- Audit events.

## UX Structure

The app starts with a role entry screen:

- Entrar como alumno.
- Entrar como trainer.
- Entrar como admin.

The student app emphasizes class discovery:

- Search by neighborhood or class.
- Filter chips for day, style, location, and available spots.
- Class cards with key details surfaced early.
- Class detail with trainer profile, cube details, payment instructions, and reservation state.

The trainer app emphasizes operations:

- Dashboard with next booking, pending proof, roster, and access timing.
- Cube booking panel with simulated Biio payment and terms acceptance.
- Class publishing form.
- Student proof validation controls.
- Reset checklist and recurring slot request.

The admin app emphasizes observability:

- KPI dashboard.
- Activity timeline.
- Bookings/classes/payment proof tables.
- Trainer quality and conduct panels.
- Mock database snapshots for architecture handoff.

## Testing

Store behavior is tested with Vitest:

- Student proof upload creates a reservation, capacity hold, notification, and audit event.
- Trainer acceptance changes reservation/class counters and notifies the student.
- Trainer booking plus class publication creates confirmed operational records.

The UI will be verified through build, browser navigation, screenshots, and role-flow smoke checks.
