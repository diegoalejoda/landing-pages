# Biio Frontend Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a frontend-only Biio prototype with student, trainer, and admin role flows backed by synthetic mock data.

**Architecture:** Use a Vite React TypeScript app with local mock database modules. Keep state transitions in `src/data/store.ts`, seed data in `src/data/mockData.ts`, and role-specific screens in `src/App.tsx` plus CSS in `src/styles.css`.

**Tech Stack:** React, TypeScript, Vite, Vitest, localStorage, lucide-react.

---

### Task 1: Mock Database

**Files:**
- Create: `src/data/types.ts`
- Create: `src/data/mockData.ts`
- Create: `src/data/store.ts`
- Test: `src/data/store.test.ts`

- [x] Write failing tests for reservation proof upload, trainer acceptance, booking, and class publishing.
- [x] Run `npm test -- src/data/store.test.ts` and verify failure due missing store module.
- [x] Implement typed entities and state transition functions.
- [x] Run `npm test -- src/data/store.test.ts` and verify pass.

### Task 2: Role-Based Prototype UI

**Files:**
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`

- [x] Build role entry screen with student, trainer, and admin entry buttons.
- [x] Build student discovery, class detail, reservation, proof upload, status, and review surfaces.
- [x] Build trainer booking, class creation, proof validation, access, roster, and reset surfaces.
- [x] Build admin dashboard, audit timeline, operational records, quality, and mock schema views.

### Task 3: Verification

**Files:**
- Modify as needed based on test/build/browser results.

- [x] Run `npm test`.
- [x] Run `npm run build`.
- [x] Start local dev server.
- [x] Open the app in the in-app browser.
- [x] Smoke test student proof upload, trainer acceptance, and admin audit visibility.
