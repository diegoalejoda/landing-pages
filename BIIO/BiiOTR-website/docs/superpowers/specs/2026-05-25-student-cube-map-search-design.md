# Student cube-map search — design

Date: 2026-05-25
Status: Approved for implementation
Scope: Student experience only (trainer and admin experiences unchanged).

## Goal

Replace the student-experience search affordances with a map-led discovery surface modeled on Airbnb's "homes + map" pattern, adapted to Gymty's prototype constraints (no map library, no external dependencies, no real geocoordinates).

The student should be able to:

1. See all cubes in the currently selected market city on a stylized map sitting above the class list.
2. Click a cube pin to narrow the class list to that cube; click again (or a "Limpiar" chip) to clear.
3. Click a class card and see its cube highlighted on the map.
4. Filter classes by week (one-click selects a 7-day window) and by minimum free spots ("# participantes").
5. Switch market city via a pill in the topbar; the map and class list both re-fit.

The map view is fixed: no pan, no zoom, no user transforms. It always shows the cubes for the selected city at a stable fit.

## Non-goals

- Real geographic accuracy. The SVG layouts are stylized neighborhood diagrams.
- Multi-cube selection on the map (one cube filter at a time).
- Multi-week ranges in the calendar (one 7-day week per click).
- Free-text search. The previous text query and the existing `StudentClassFilterMenu` are removed in favor of the three pills.
- Changes to trainer or admin experiences.
- Adding latitude/longitude to the `Cube` data type. Coordinates live only in the prototype's map-layouts module.

## Architecture

### New files

- `src/components/cube-map.tsx` — pure component. Props: `{ cubes, layout, selectedCubeId, activeCubeId, classCountByCubeId, onCubeClick }`. Renders one SVG per market city with one pin per cube. Stateless.
- `src/components/student-search-bar.tsx` — three-segment pill: Ciudad · Fechas · # Participantes. Owns the per-pill popover open state internally; data flows in/out via controlled props.
- `src/lib/map-layouts.ts` — exports `CUBE_MAP_LAYOUTS: Record<MarketCity, CubeMapLayout>`. Each layout is a hand-authored SVG background (`background: ReactNode`) plus `cubePositions: Record<cubeId, { x: number; y: number }>` and optional `labelOffsets`.

### Edited files

- `src/App.tsx`
  - `WorkspaceShell` topbar replaces the existing `MarketCitySelect` + `topbar-search` input + `StudentClassFilterMenu` block with `<StudentSearchBar>` when `role === "student"`.
  - `App` lifts and owns the new state: `weekStart`, `participants`, `selectedCubeId`, `selectedClassId`. Removes `classQuery` and `activeClassFilters`.
  - `StudentExperience` renders `<CubeMap>` above `.class-list`, threads the new filter values into `filterStudentClasses`.
- `src/lib/class-filters.ts` — new signature `filterStudentClasses(database, { marketCity, weekStart, weekEnd, minFreeSpots, cubeId })`. Drops the `query` and `filters` parameters and the `matchesStudentClassFilters` helper. Keeps the city + published-status + default-30-day-window logic.
- `src/lib/dates.ts` — adds `weekRangeFor(iso: string): { start: string; end: string }` returning the Monday→Sunday window containing the input date, and `isWithinRange(iso, startIso, endIso): boolean` (inclusive on both ends).
- `src/styles.css` — adds styles for `.cube-map`, `.cube-pin`, `.cube-pin.active`, `.cube-pin.selected`, `.cube-pin-label`, `.search-pill-group`, `.search-pill`, `.search-pill[aria-expanded="true"]`, `.search-popover`, `.week-picker`, `.week-row`, `.week-row.disabled`, `.participant-stepper`. Refactors `.topbar` to host the new centered pill group.
- `src/components/market-city-select.tsx` — deleted (logic absorbed into `student-search-bar.tsx`).
- `src/components/student-class-filter-menu.tsx` — deleted (replaced by Fechas and Participantes pills).

### Test files

- `src/lib/class-filters.test.ts` — updated to the new signature; adds cases for week range, min-free-spots, cube filter, and combined filters.
- `src/lib/dates.test.ts` — adds cases for `weekRangeFor` and `isWithinRange` boundary behavior.
- `src/components/cube-map.test.tsx` — new component tests (3 cases: render, click, visual state classes).
- `src/components/student-search-bar.test.tsx` — new component tests (4 cases: city popover, week selection, "Cualquier semana" clear, participants stepper clamping).

## State

Owned by `App`:

```ts
marketCity: MarketCity              // existing
weekStart: string | null            // ISO Monday date; null = default 30-day window
participants: number                // 1..6; 1 means "any"
selectedCubeId: string | null       // pin-click filter
selectedClassId: string | null      // class-card selection (moved up from StudentExperience)
```

Removed: `classQuery`, `activeClassFilters`.

Derived in `StudentExperience`:

```ts
weekEnd = weekStart ? addDays(weekStart, 6) : null
filteredClasses = filterStudentClasses(database, {
  marketCity,
  weekStart, weekEnd,           // both null → fallback 30-day window
  minFreeSpots: participants,   // 1 = no-op
  cubeId: selectedCubeId,       // null = no cube filter
})
cubesInCity = database.cubes.filter(c => resolveCubeCity(c.address, c.city) === marketCity)
// pin counts ignore the selectedCubeId filter so non-selected pins still show their would-match count
classCountByCubeId = countByCubeId(
  filterStudentClasses(database, { marketCity, weekStart, weekEnd, minFreeSpots: participants, cubeId: null })
)
selectedClassCubeId = filteredClasses.find(c => c.id === selectedClassId)?.cubeId ?? null
```

## Event flow

| Event | Effect |
|------|------|
| City changed | `selectedCubeId = null`, `selectedClassId = null`. Week and participants stay. Map remounts with the new city's layout. |
| Week picked (any cell in row) | `weekStart = monday-of-that-row`. If `selectedClassId`'s class falls outside the new range, reset it. |
| "Cualquier semana" link | `weekStart = null`. |
| Participants changed | `participants = n`. If `selectedClassId`'s class no longer has `n` free spots, reset it. |
| Pin clicked | If `selectedCubeId === cubeId` then clear, else set. `selectedClassId` reset either way. |
| Class card clicked | `selectedClassId = id`. Map highlights `selectedClass.cubeId` as the `selected` pin (distinct from `active`). |
| "Limpiar" chip clicked | `selectedCubeId = null`. |

## Search bar

Single rounded segmented pill, three buttons divided by hairlines, centered in the topbar when role is student.

```
[📍 Ciudad · Cúcuta] | [📅 25 May – 31 May] | [👥 3 participantes]
```

Each pill button opens a popover anchored beneath it. Only one popover open at a time. Click-outside or Escape closes.

### Ciudad pill

- Button: small label "Ciudad" + bold `marketCity`.
- Popover: vertical list of `Cúcuta / Bucaramanga / Medellín` with a checkmark on the active item. Single-select.

### Fechas pill (week picker)

- Button: small "Fechas" + bold range string (`25 May – 31 May`) or muted "Próximos 30 días" when `weekStart === null`.
- Popover: month grid with prev/next month chevrons, 6 rows × 7 columns, Monday-first.
- Row-based selection: hovering any cell highlights the whole row; clicking any cell sets `weekStart` to that row's Monday. Individual day cells are not independently selectable.
- Weeks entirely before `REFERENCE_TODAY` are dimmed and unclickable.
- Footer: "Cualquier semana" link clears back to the 30-day default.

### Participantes pill

- Button: small "# Participantes" + bold `${n} participantes`, muted "Cualquiera" when `n === 1`.
- Popover: a `–` button, the number, a `+` button. Clamped to 1..6. Footer "Cualquier número de cupos" sets back to 1.

### Active filter chip

Below the search bar, in the student panel, one chip appears when `selectedCubeId !== null`: `Cubo: {cube.name}  ×`. The `×` clears the cube filter. No chip when no filter.

## Map

### Container

- `.cube-map` block, full panel width, height `clamp(220px, 32vh, 320px)`, rounded 16px, neutral surface.
- One `<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet">` inside.
- No pan, no zoom, no user transforms. The SVG is a static stage.

### Per-city layouts (`map-layouts.ts`)

```ts
export type CubeMapLayout = {
  city: MarketCity;
  background: ReactNode;                  // <g> of <path>/<rect>/<circle> drawing stylized streets + landmarks
  cubePositions: Record<string, { x: number; y: number }>;
  labelOffsets?: Record<string, { dx: number; dy: number }>;
};
```

Three layouts (one per market city). Each is a stylized neighborhood diagram, not a real map. Backgrounds use muted neutrals with a single soft accent stroke; no text labels on the background (neighborhood names live on pins).

### Pin

```
<g class="cube-pin {active|selected|empty}" transform="translate(x,y)">
  <button>  <-- via foreignObject for accessibility + CSS pill reuse -->
    <span class="cube-pin-dot" />
    <span class="cube-pin-label">
      <strong>{cube.name}</strong>
      <span>{count} {count === 1 ? 'clase' : 'clases'}</span>  // or 'Sin clases' when count === 0
    </span>
  </button>
</g>
```

- `aria-label`: `"Filtrar por {cube.name}, {count} clases disponibles"` (or `"sin clases esta semana"`).
- Hover: scale 1.05 from the dot origin; raises the label shadow. Disabled while `active`.
- Visual states (CSS):
  - Default: neutral dot, white label card, dark text.
  - `selected` (class-card selection): dot ring orange, label gets thin orange border.
  - `active` (pin-click filter): dot fills solid orange, label inverts to orange background / white text.
  - `empty` (`count === 0`): dot dashed border, label text muted ("Sin clases").

`active` and `selected` are mutually exclusive at the data layer (selecting a class resets the cube filter and vice versa).

## Filtering rules

`filterStudentClasses` in [class-filters.ts](src/lib/class-filters.ts) — new signature:

```ts
function filterStudentClasses(database, {
  marketCity,
  weekStart, weekEnd,    // both null → fallback to default window
  minFreeSpots,          // 1 = no-op
  cubeId,                // null = no cube filter
}): TrainingClass[]
```

Rules applied in order:

1. `status === "published"`.
2. Cube city must match `marketCity` via `resolveCubeCity`.
3. Booking start time within `[weekStart, weekEnd]` if both provided; otherwise within `isWithinNextDays(startTime, 30, REFERENCE_TODAY)`.
4. `capacity - acceptedSpots - heldSpots >= minFreeSpots`.
5. If `cubeId` is not null, `klass.cubeId === cubeId`.

Free-text query, "hoy / funcional / nearby-favorites" filters are dropped. Their tests are removed from `class-filters.test.ts`.

## Date helpers

`src/lib/dates.ts` adds:

- `weekRangeFor(iso)`: returns the Monday-through-Sunday range that contains the given date. ISO date strings only (no times). Monday-first.
- `isWithinRange(iso, startIso, endIso)`: inclusive at both ends. Compares date portions only; time-of-day on the booking is irrelevant for membership.

## Accessibility

- Pin elements are real `<button>` elements (wrapped in `foreignObject`) with descriptive `aria-label`s.
- Search-pill buttons use `aria-haspopup="dialog"` and `aria-expanded` reflecting popover state.
- Keyboard tab order in student view: Ciudad pill → Fechas pill → Participantes pill → cube pins (in city's `cubePositions` declaration order) → first class card → … → detail panel actions.
- Escape closes any open popover.

## Testing

Vitest + Testing Library, matching the existing pure-function bias.

### Pure logic

- `class-filters.test.ts`: week-range narrows, default 30-day fallback, min-free-spots filter, cubeId isolation, combined filter case.
- `dates.test.ts`: `weekRangeFor` returns correct Monday-to-Sunday window for a mid-week date and for a Monday itself; `isWithinRange` handles inclusive boundaries and a Sunday→Monday adjacency.

### Components

- `cube-map.test.tsx`:
  1. Renders one button per cube in `cubes`, with name and count.
  2. Calls `onCubeClick(cubeId)` on activation.
  3. Applies `active` / `selected` class names per the matching id props.
- `student-search-bar.test.tsx`:
  1. Ciudad pill opens, selecting a city calls `onMarketCityChange` and closes the popover.
  2. Fechas pill: clicking any cell in a week row calls `onWeekChange(monday-of-that-row)`.
  3. "Cualquier semana" link calls `onWeekChange(null)`.
  4. Participants stepper `+` and `–` clamp to 1..6 and call `onParticipantsChange(n)`.

### Manual verification

Run `npm run dev`, switch to student role, exercise:

- Each pill opens, selects, closes.
- Switching city re-fits the map and re-fills the class list.
- Clicking a pin filters the list and marks the pin `active`; clicking again clears.
- Clicking a class card marks its pin `selected`.
- Week and participants filters narrow the class list and update pin counts.
- The active-filter chip appears and clears the cube filter when removed.

## Out of scope (deferred)

- Real geocoding or lat/lng on `Cube`.
- Multi-cube map filter.
- Multi-week date range.
- Restoring free-text search alongside the new pills.
- Map interactions on trainer/admin experiences.
