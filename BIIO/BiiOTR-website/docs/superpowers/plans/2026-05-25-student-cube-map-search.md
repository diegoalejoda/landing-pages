# Student cube-map search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the student-experience topbar search and class list with a map-led discovery surface: schematic SVG map sitting above the class list, three-segment search pill (Ciudad · Fechas · # Participantes), pin-click cube filtering, and class-card → pin highlight sync.

**Architecture:** Hand-authored SVG layouts per market city in a new `src/lib/map-layouts.ts`. Two new pure components in `src/components/`. State lifted into `App.tsx`. Filter pipeline updated in `src/lib/class-filters.ts` to a structured-options signature. No new dependencies.

**Tech Stack:** Vite + React 19 + TypeScript, Vitest + Testing Library, Tailwind v4 utility CSS plus the project's custom `src/styles.css`. Lucide icons.

**Spec:** `docs/superpowers/specs/2026-05-25-student-cube-map-search-design.md`

**Reference today:** `REFERENCE_TODAY = "2026-05-24T00:00:00-05:00"` (from [src/lib/dates.ts:1](src/lib/dates.ts#L1)).

---

## Task 1: Date helpers — `weekRangeFor` and `isWithinRange`

**Files:**
- Modify: `src/lib/dates.ts`
- Test: `src/lib/dates.test.ts`

The week is Monday-first to match the Spanish-language convention and the project's `REFERENCE_TODAY` (Sunday, 2026-05-24). `weekRangeFor` returns ISO date-only strings (`YYYY-MM-DD`) so they compose cleanly with booking timestamps via prefix comparison.

- [ ] **Step 1: Append failing tests to `src/lib/dates.test.ts`**

Append to the bottom of the existing file:

```ts
import { isWithinRange, weekRangeFor } from "./dates";

describe("weekRangeFor", () => {
  it("returns Monday→Sunday for a mid-week date", () => {
    // 2026-05-27 is a Wednesday
    expect(weekRangeFor("2026-05-27")).toEqual({
      start: "2026-05-25",
      end: "2026-05-31"
    });
  });

  it("returns the same week when the input is the Monday", () => {
    expect(weekRangeFor("2026-05-25")).toEqual({
      start: "2026-05-25",
      end: "2026-05-31"
    });
  });

  it("returns the previous Monday when the input is a Sunday", () => {
    // 2026-05-24 is a Sunday
    expect(weekRangeFor("2026-05-24")).toEqual({
      start: "2026-05-18",
      end: "2026-05-24"
    });
  });

  it("accepts a full ISO timestamp and ignores the time portion", () => {
    expect(weekRangeFor("2026-05-27T18:30:00-05:00")).toEqual({
      start: "2026-05-25",
      end: "2026-05-31"
    });
  });
});

describe("isWithinRange", () => {
  it("returns true when the target equals the start (inclusive)", () => {
    expect(isWithinRange("2026-05-25T07:00:00-05:00", "2026-05-25", "2026-05-31")).toBe(true);
  });

  it("returns true when the target equals the end (inclusive)", () => {
    expect(isWithinRange("2026-05-31T22:00:00-05:00", "2026-05-25", "2026-05-31")).toBe(true);
  });

  it("returns false when the target is the day after the end", () => {
    expect(isWithinRange("2026-06-01T00:00:00-05:00", "2026-05-25", "2026-05-31")).toBe(false);
  });

  it("returns false when the target is the day before the start", () => {
    expect(isWithinRange("2026-05-24T23:00:00-05:00", "2026-05-25", "2026-05-31")).toBe(false);
  });
});
```

- [ ] **Step 2: Run the new tests to verify they fail**

Run: `npx vitest run src/lib/dates.test.ts`
Expected: FAIL with errors about `weekRangeFor`/`isWithinRange` not exported.

- [ ] **Step 3: Implement the helpers**

Replace the contents of `src/lib/dates.ts` with:

```ts
export const REFERENCE_TODAY = "2026-05-24T00:00:00-05:00";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const isWithinNextDays = (iso: string, days: number, reference: string = REFERENCE_TODAY): boolean => {
  const target = new Date(iso).getTime();
  const start = new Date(reference).getTime();
  if (Number.isNaN(target) || Number.isNaN(start)) return false;
  const end = start + days * MS_PER_DAY;
  return target >= start && target <= end;
};

const isoDateOnly = (iso: string): string => iso.slice(0, 10);

const addDaysIso = (isoDate: string, days: number): string => {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const weekRangeFor = (iso: string): { start: string; end: string } => {
  const dateOnly = isoDateOnly(iso);
  const [year, month, day] = dateOnly.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const jsDow = date.getUTCDay();           // 0=Sun..6=Sat
  const offsetFromMonday = (jsDow + 6) % 7; // Mon=0, Sun=6
  const start = addDaysIso(dateOnly, -offsetFromMonday);
  const end = addDaysIso(start, 6);
  return { start, end };
};

export const isWithinRange = (iso: string, startDate: string, endDate: string): boolean => {
  const target = isoDateOnly(iso);
  return target >= startDate && target <= endDate;
};
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/lib/dates.test.ts`
Expected: PASS (all date tests, including existing `REFERENCE_TODAY` and `isWithinNextDays` ones).

- [ ] **Step 5: Commit**

```bash
git add src/lib/dates.ts src/lib/dates.test.ts
git commit -m "feat(dates): add weekRangeFor and isWithinRange helpers"
```

---

## Task 2: Update `filterStudentClasses` to the structured-options signature

**Files:**
- Modify: `src/lib/class-filters.ts`
- Modify: `src/lib/class-filters.test.ts`

The new signature is `filterStudentClasses(database, options)` where options carries `marketCity`, `weekStart`, `weekEnd`, `minFreeSpots`, and `cubeId`. The old `query` text search and the four named filters (`hoy`/`funcional`/`two-plus-spots`/`nearby-favorites`) are removed entirely. Callers will be updated in Task 6.

- [ ] **Step 1: Replace the test file with new TDD cases**

Overwrite `src/lib/class-filters.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createInitialDatabase } from "@/data/store";
import { filterStudentClasses } from "@/lib/class-filters";

describe("filterStudentClasses", () => {
  it("returns published classes for a city within the default 30-day window when no filters are provided", () => {
    const database = createInitialDatabase();
    const classes = filterStudentClasses(database, { marketCity: "Cúcuta" });

    expect(classes.length).toBeGreaterThanOrEqual(3);
    classes.forEach((klass) => {
      const cube = database.cubes.find((item) => item.id === klass.cubeId);
      expect(cube?.city).toBe("Cúcuta");
      expect(klass.status).toBe("published");
    });
  });

  it("narrows results to a one-week range when weekStart/weekEnd are provided", () => {
    const database = createInitialDatabase();
    const weekResult = filterStudentClasses(database, {
      marketCity: "Cúcuta",
      weekStart: "2026-05-25",
      weekEnd: "2026-05-31"
    });

    const bookingIds = new Set(weekResult.map((item) => item.bookingId));
    bookingIds.forEach((bookingId) => {
      const booking = database.bookings.find((b) => b.id === bookingId)!;
      const date = booking.startTime.slice(0, 10);
      expect(date >= "2026-05-25" && date <= "2026-05-31").toBe(true);
    });
    // Sanity: at least one class in seed data lives in that week for Cúcuta
    expect(weekResult.length).toBeGreaterThan(0);
  });

  it("excludes classes whose free spots are below minFreeSpots", () => {
    const database = createInitialDatabase();
    const result = filterStudentClasses(database, {
      marketCity: "Cúcuta",
      minFreeSpots: 5
    });

    result.forEach((klass) => {
      expect(klass.capacity - klass.acceptedSpots - klass.heldSpots).toBeGreaterThanOrEqual(5);
    });
  });

  it("returns only classes for the selected cube when cubeId is provided", () => {
    const database = createInitialDatabase();
    const result = filterStudentClasses(database, {
      marketCity: "Cúcuta",
      cubeId: "cube-riviera-functional"
    });

    expect(result.length).toBeGreaterThan(0);
    result.forEach((klass) => {
      expect(klass.cubeId).toBe("cube-riviera-functional");
    });
  });

  it("composes all filters together", () => {
    const database = createInitialDatabase();
    const result = filterStudentClasses(database, {
      marketCity: "Bucaramanga",
      weekStart: "2026-05-25",
      weekEnd: "2026-05-31",
      minFreeSpots: 3,
      cubeId: "cube-bca-giron"
    });

    result.forEach((klass) => {
      const cube = database.cubes.find((item) => item.id === klass.cubeId);
      const booking = database.bookings.find((b) => b.id === klass.bookingId)!;
      const date = booking.startTime.slice(0, 10);
      expect(cube?.city).toBe("Bucaramanga");
      expect(klass.cubeId).toBe("cube-bca-giron");
      expect(date >= "2026-05-25" && date <= "2026-05-31").toBe(true);
      expect(klass.capacity - klass.acceptedSpots - klass.heldSpots).toBeGreaterThanOrEqual(3);
    });
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/lib/class-filters.test.ts`
Expected: FAIL — type signature of `filterStudentClasses` doesn't accept an options object yet.

- [ ] **Step 3: Replace the implementation**

Overwrite `src/lib/class-filters.ts`:

```ts
import type { BiioDatabase, MarketCity, TrainingClass } from "@/data/types";
import { resolveCubeCity } from "@/data/store";
import { REFERENCE_TODAY, isWithinNextDays, isWithinRange } from "@/lib/dates";

export type StudentClassFilterOptions = {
  marketCity: MarketCity;
  weekStart?: string | null;
  weekEnd?: string | null;
  minFreeSpots?: number;
  cubeId?: string | null;
};

export function filterStudentClasses(
  database: BiioDatabase,
  options: StudentClassFilterOptions
): TrainingClass[] {
  const { marketCity, weekStart, weekEnd, minFreeSpots, cubeId } = options;
  return database.classes.filter((item) => {
    if (item.status !== "published") return false;

    const itemCube = database.cubes.find((cubeItem) => cubeItem.id === item.cubeId);
    const city = resolveCubeCity(itemCube?.address, itemCube?.city);
    if (city !== marketCity) return false;

    const booking = database.bookings.find((b) => b.id === item.bookingId);
    if (!booking) return false;

    if (weekStart && weekEnd) {
      if (!isWithinRange(booking.startTime, weekStart, weekEnd)) return false;
    } else if (!isWithinNextDays(booking.startTime, 30, REFERENCE_TODAY)) {
      return false;
    }

    if (typeof minFreeSpots === "number" && minFreeSpots > 1) {
      const free = item.capacity - item.acceptedSpots - item.heldSpots;
      if (free < minFreeSpots) return false;
    }

    if (cubeId && item.cubeId !== cubeId) return false;

    return true;
  });
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/lib/class-filters.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/class-filters.ts src/lib/class-filters.test.ts
git commit -m "feat(filters): switch filterStudentClasses to structured options"
```

Note: the project will not type-check yet because `App.tsx` still calls the old signature. That is fixed in Task 6.

---

## Task 3: Create map-layouts module

**Files:**
- Create: `src/lib/map-layouts.ts`

This module is pure data + JSX. There is no test for visual layouts — testing hand-authored coordinates would just restate the file. The pin positions are stylized, not geographically accurate.

- [ ] **Step 1: Create the file**

Create `src/lib/map-layouts.ts` with the following exact content:

```tsx
import type { ReactNode } from "react";
import type { MarketCity } from "@/data/types";

export type CubeMapLayout = {
  city: MarketCity;
  viewBox: string;
  background: ReactNode;
  cubePositions: Record<string, { x: number; y: number }>;
  labelOffsets?: Record<string, { dx: number; dy: number }>;
};

const VIEW_BOX = "0 0 800 360";

// Shared stylized helpers — kept inline (no DRY abstraction yet, only three layouts).

const cucuta: CubeMapLayout = {
  city: "Cúcuta",
  viewBox: VIEW_BOX,
  background: (
    <g>
      <rect x="0" y="0" width="800" height="360" fill="#fff4e6" />
      {/* Río Pamplonita ribbon on the right edge */}
      <path d="M 740 0 Q 700 90 720 180 T 740 360" fill="none" stroke="#bcdcef" strokeWidth="18" strokeLinecap="round" />
      {/* Parque Santander green patch */}
      <rect x="320" y="150" width="120" height="80" rx="14" fill="#d6efd6" />
      {/* Diagonal avenida 0 */}
      <path d="M 60 320 L 760 60" stroke="#f0dfd1" strokeWidth="6" strokeLinecap="round" />
      {/* Calle 10 */}
      <path d="M 40 200 L 720 200" stroke="#f0dfd1" strokeWidth="4" strokeLinecap="round" />
      {/* Calle 12 */}
      <path d="M 40 260 L 720 260" stroke="#f0dfd1" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  cubePositions: {
    "cube-riviera-functional": { x: 220, y: 130 },
    "cube-centro-mobility": { x: 470, y: 230 }
  },
  labelOffsets: {
    "cube-riviera-functional": { dx: 14, dy: -8 },
    "cube-centro-mobility": { dx: 14, dy: -8 }
  }
};

const bucaramanga: CubeMapLayout = {
  city: "Bucaramanga",
  viewBox: VIEW_BOX,
  background: (
    <g>
      <rect x="0" y="0" width="800" height="360" fill="#fff4e6" />
      {/* Meseta edge contour curve */}
      <path d="M 0 80 Q 200 60 380 110 T 800 90" fill="none" stroke="#f0dfd1" strokeWidth="5" />
      {/* Parque San Pío green patch (Cabecera) */}
      <rect x="500" y="120" width="100" height="70" rx="14" fill="#d6efd6" />
      {/* Autopista a Girón */}
      <path d="M 60 60 L 280 320" stroke="#f0dfd1" strokeWidth="6" strokeLinecap="round" />
      {/* Carrera 27 */}
      <path d="M 540 40 L 540 340" stroke="#f0dfd1" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  cubePositions: {
    "cube-bca-giron": { x: 200, y: 250 },
    "cube-bca-cabecera": { x: 550, y: 160 }
  },
  labelOffsets: {
    "cube-bca-giron": { dx: 14, dy: -8 },
    "cube-bca-cabecera": { dx: 14, dy: -8 }
  }
};

const medellin: CubeMapLayout = {
  city: "Medellín",
  viewBox: VIEW_BOX,
  background: (
    <g>
      <rect x="0" y="0" width="800" height="360" fill="#fff4e6" />
      {/* Río Medellín down the middle */}
      <path d="M 400 0 Q 380 90 420 180 T 400 360" fill="none" stroke="#bcdcef" strokeWidth="18" strokeLinecap="round" />
      {/* Parque Lleras green patch (Poblado) */}
      <rect x="540" y="240" width="100" height="70" rx="14" fill="#d6efd6" />
      {/* Circular 3 (Laureles) */}
      <path d="M 80 220 Q 180 180 280 230" stroke="#f0dfd1" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* Avenida El Poblado */}
      <path d="M 500 40 L 620 340" stroke="#f0dfd1" strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  cubePositions: {
    "cube-med-poblado": { x: 580, y: 270 },
    "cube-med-laureles": { x: 200, y: 200 }
  },
  labelOffsets: {
    "cube-med-poblado": { dx: 14, dy: -8 },
    "cube-med-laureles": { dx: 14, dy: -8 }
  }
};

export const CUBE_MAP_LAYOUTS: Record<MarketCity, CubeMapLayout> = {
  "Cúcuta": cucuta,
  "Bucaramanga": bucaramanga,
  "Medellín": medellin
};
```

- [ ] **Step 2: Verify TypeScript is happy with the new file**

Run: `npx tsc -b --noEmit`
Expected: Failures only in `App.tsx` and component files for unrelated changes still pending. Confirm no error originates in `src/lib/map-layouts.ts`. If `tsc` complains about the rename `.tsx`, ensure the file was created as `map-layouts.ts` — TypeScript still allows JSX in `.ts` files when the project's `tsconfig.json` `"jsx"` setting is set. If `tsc` reports JSX-not-allowed for `.ts`, rename the file to `src/lib/map-layouts.tsx` and update import paths accordingly throughout this plan.

- [ ] **Step 3: Commit**

```bash
git add src/lib/map-layouts.ts
git commit -m "feat(map): add per-city CubeMapLayout data and SVG backgrounds"
```

---

## Task 4: CubeMap component

**Files:**
- Create: `src/components/cube-map.tsx`
- Test: `src/components/cube-map.test.tsx`

The component is pure: it takes the layout for the current city, the list of cubes, optional `activeCubeId` / `selectedCubeId` / `classCountByCubeId`, and an `onCubeClick` callback. It renders an SVG with one button per cube positioned at `cubePositions[cubeId]`.

- [ ] **Step 1: Write the failing test**

Create `src/components/cube-map.test.tsx`:

```tsx
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CubeMap } from "./cube-map";
import { CUBE_MAP_LAYOUTS } from "@/lib/map-layouts";
import type { Cube } from "@/data/types";

const cucutaCubes: Cube[] = [
  {
    id: "cube-riviera-functional",
    name: "Cubo Riviera",
    category: "Functional",
    city: "Cúcuta",
    neighborhood: "La Riviera",
    address: "Calle 12 #4-80, Cúcuta",
    equipment: [],
    amenities: [],
    capacity: 6,
    basePrice: 52000,
    status: "active"
  },
  {
    id: "cube-centro-mobility",
    name: "Cubo Centro",
    category: "Recovery/Mobility",
    city: "Cúcuta",
    neighborhood: "Centro",
    address: "Av. 0 #10-21, Cúcuta",
    equipment: [],
    amenities: [],
    capacity: 6,
    basePrice: 46000,
    status: "active"
  }
];

describe("CubeMap", () => {
  it("renders one button per cube with name and class-count label", () => {
    render(
      <CubeMap
        layout={CUBE_MAP_LAYOUTS["Cúcuta"]}
        cubes={cucutaCubes}
        activeCubeId={null}
        selectedCubeId={null}
        classCountByCubeId={{
          "cube-riviera-functional": 3,
          "cube-centro-mobility": 1
        }}
        onCubeClick={() => {}}
      />
    );

    const riviera = screen.getByRole("button", { name: /Cubo Riviera/ });
    const centro = screen.getByRole("button", { name: /Cubo Centro/ });
    expect(within(riviera).getByText("Cubo Riviera")).toBeInTheDocument();
    expect(within(riviera).getByText("3 clases")).toBeInTheDocument();
    expect(within(centro).getByText("1 clase")).toBeInTheDocument();
  });

  it("renders 'Sin clases' when the count for a cube is zero", () => {
    render(
      <CubeMap
        layout={CUBE_MAP_LAYOUTS["Cúcuta"]}
        cubes={cucutaCubes}
        activeCubeId={null}
        selectedCubeId={null}
        classCountByCubeId={{
          "cube-riviera-functional": 0,
          "cube-centro-mobility": 2
        }}
        onCubeClick={() => {}}
      />
    );

    const riviera = screen.getByRole("button", { name: /Cubo Riviera/ });
    expect(within(riviera).getByText("Sin clases")).toBeInTheDocument();
  });

  it("calls onCubeClick with the cube id when a pin is clicked", () => {
    const handler = vi.fn();
    render(
      <CubeMap
        layout={CUBE_MAP_LAYOUTS["Cúcuta"]}
        cubes={cucutaCubes}
        activeCubeId={null}
        selectedCubeId={null}
        classCountByCubeId={{}}
        onCubeClick={handler}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Cubo Riviera/ }));
    expect(handler).toHaveBeenCalledWith("cube-riviera-functional");
  });

  it("applies the 'active' class to the active pin and 'selected' to the selected pin", () => {
    render(
      <CubeMap
        layout={CUBE_MAP_LAYOUTS["Cúcuta"]}
        cubes={cucutaCubes}
        activeCubeId="cube-riviera-functional"
        selectedCubeId="cube-centro-mobility"
        classCountByCubeId={{}}
        onCubeClick={() => {}}
      />
    );

    const riviera = screen.getByRole("button", { name: /Cubo Riviera/ });
    const centro = screen.getByRole("button", { name: /Cubo Centro/ });
    expect(riviera.className).toContain("active");
    expect(centro.className).toContain("selected");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/components/cube-map.test.tsx`
Expected: FAIL — `CubeMap` not exported.

- [ ] **Step 3: Implement the component**

Create `src/components/cube-map.tsx`:

```tsx
import type { Cube } from "@/data/types";
import type { CubeMapLayout } from "@/lib/map-layouts";

type CubeMapProps = {
  layout: CubeMapLayout;
  cubes: Cube[];
  activeCubeId: string | null;
  selectedCubeId: string | null;
  classCountByCubeId: Record<string, number>;
  onCubeClick: (cubeId: string) => void;
};

const PIN_LABEL_WIDTH = 132;
const PIN_LABEL_HEIGHT = 46;

function pinStateClass(active: boolean, selected: boolean, empty: boolean): string {
  const states = ["cube-pin"];
  if (active) states.push("active");
  else if (selected) states.push("selected");
  if (empty) states.push("empty");
  return states.join(" ");
}

export function CubeMap({
  layout,
  cubes,
  activeCubeId,
  selectedCubeId,
  classCountByCubeId,
  onCubeClick
}: CubeMapProps) {
  return (
    <div className="cube-map" role="region" aria-label={`Mapa de cubos en ${layout.city}`}>
      <svg viewBox={layout.viewBox} preserveAspectRatio="xMidYMid meet" role="img" aria-hidden="true">
        {layout.background}
        {cubes.map((cube) => {
          const position = layout.cubePositions[cube.id];
          if (!position) return null;
          const count = classCountByCubeId[cube.id] ?? 0;
          const active = activeCubeId === cube.id;
          const selected = !active && selectedCubeId === cube.id;
          const empty = count === 0;
          const offset = layout.labelOffsets?.[cube.id] ?? { dx: 14, dy: -8 };
          const countLabel = empty ? "Sin clases" : `${count} ${count === 1 ? "clase" : "clases"}`;
          const aria = empty
            ? `Filtrar por ${cube.name}, sin clases esta semana`
            : `Filtrar por ${cube.name}, ${count} ${count === 1 ? "clase" : "clases"} disponibles`;
          return (
            <g key={cube.id} transform={`translate(${position.x} ${position.y})`}>
              <foreignObject
                x={offset.dx}
                y={offset.dy - PIN_LABEL_HEIGHT / 2}
                width={PIN_LABEL_WIDTH}
                height={PIN_LABEL_HEIGHT}
              >
                <button
                  type="button"
                  className={pinStateClass(active, selected, empty)}
                  aria-label={aria}
                  aria-pressed={active}
                  onClick={() => onCubeClick(cube.id)}
                >
                  <span className="cube-pin-label">
                    <strong>{cube.name}</strong>
                    <span>{countLabel}</span>
                  </span>
                </button>
              </foreignObject>
              <circle className="cube-pin-dot" r={8} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/components/cube-map.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/cube-map.tsx src/components/cube-map.test.tsx
git commit -m "feat(cube-map): add schematic SVG map with cube pins"
```

---

## Task 5a: StudentSearchBar — Ciudad pill

**Files:**
- Create: `src/components/student-search-bar.tsx`
- Test: `src/components/student-search-bar.test.tsx`

The component is a controlled three-segment pill. Build incrementally — city pill first, dates pill second, participants pill third. Internal state is just `openPill: "city" | "dates" | "participants" | null`.

- [ ] **Step 1: Write the failing test for the Ciudad pill**

Create `src/components/student-search-bar.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StudentSearchBar } from "./student-search-bar";

const defaultProps = {
  marketCity: "Cúcuta" as const,
  onMarketCityChange: () => {},
  weekStart: null,
  onWeekChange: () => {},
  participants: 1,
  onParticipantsChange: () => {}
};

describe("StudentSearchBar — Ciudad pill", () => {
  it("renders the current city in the trigger label", () => {
    render(<StudentSearchBar {...defaultProps} />);
    const trigger = screen.getByRole("button", { name: /Ciudad/ });
    expect(trigger.textContent).toContain("Cúcuta");
  });

  it("opens the city popover and calls onMarketCityChange when a city is picked", () => {
    const onMarketCityChange = vi.fn();
    render(<StudentSearchBar {...defaultProps} onMarketCityChange={onMarketCityChange} />);

    fireEvent.click(screen.getByRole("button", { name: /Ciudad/ }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Medellín" }));

    expect(onMarketCityChange).toHaveBeenCalledWith("Medellín");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/components/student-search-bar.test.tsx`
Expected: FAIL — `StudentSearchBar` not exported.

- [ ] **Step 3: Implement the city pill only**

Create `src/components/student-search-bar.tsx`:

```tsx
import { useEffect, useRef, useState } from "react";
import { CalendarDays, MapPin, Users } from "lucide-react";
import type { MarketCity } from "@/data/types";

const CITIES: MarketCity[] = ["Cúcuta", "Bucaramanga", "Medellín"];

type StudentSearchBarProps = {
  marketCity: MarketCity;
  onMarketCityChange: (city: MarketCity) => void;
  weekStart: string | null;
  onWeekChange: (weekStart: string | null) => void;
  participants: number;
  onParticipantsChange: (participants: number) => void;
};

type PillId = "city" | "dates" | "participants" | null;

export function StudentSearchBar({
  marketCity,
  onMarketCityChange,
  weekStart: _weekStart,
  onWeekChange: _onWeekChange,
  participants: _participants,
  onParticipantsChange: _onParticipantsChange
}: StudentSearchBarProps) {
  const [openPill, setOpenPill] = useState<PillId>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (openPill === null) return;
    const onDocClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpenPill(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPill(null);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [openPill]);

  return (
    <div className="student-search-pill-group" ref={containerRef}>
      <div className="student-search-pill-segment">
        <button
          type="button"
          className="student-search-pill"
          aria-haspopup="menu"
          aria-expanded={openPill === "city"}
          onClick={() => setOpenPill((current) => (current === "city" ? null : "city"))}
        >
          <MapPin size={16} aria-hidden="true" />
          <span className="student-search-pill-label">
            <small>Ciudad</small>
            <strong>{marketCity}</strong>
          </span>
        </button>
        {openPill === "city" && (
          <div className="student-search-popover" role="menu" aria-label="Seleccionar ciudad">
            {CITIES.map((city) => (
              <button
                type="button"
                key={city}
                role="menuitemradio"
                aria-checked={city === marketCity}
                className={`student-search-popover-item ${city === marketCity ? "active" : ""}`}
                onClick={() => {
                  onMarketCityChange(city);
                  setOpenPill(null);
                }}
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      <span className="student-search-pill-divider" aria-hidden="true" />

      <div className="student-search-pill-segment">
        <button
          type="button"
          className="student-search-pill"
          aria-haspopup="dialog"
          aria-expanded={openPill === "dates"}
          onClick={() => setOpenPill((current) => (current === "dates" ? null : "dates"))}
        >
          <CalendarDays size={16} aria-hidden="true" />
          <span className="student-search-pill-label">
            <small>Fechas</small>
            <strong className="muted">Próximos 30 días</strong>
          </span>
        </button>
      </div>

      <span className="student-search-pill-divider" aria-hidden="true" />

      <div className="student-search-pill-segment">
        <button
          type="button"
          className="student-search-pill"
          aria-haspopup="dialog"
          aria-expanded={openPill === "participants"}
          onClick={() => setOpenPill((current) => (current === "participants" ? null : "participants"))}
        >
          <Users size={16} aria-hidden="true" />
          <span className="student-search-pill-label">
            <small># Participantes</small>
            <strong className="muted">Cualquiera</strong>
          </span>
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/components/student-search-bar.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/student-search-bar.tsx src/components/student-search-bar.test.tsx
git commit -m "feat(search-bar): add StudentSearchBar with city pill"
```

---

## Task 5b: StudentSearchBar — Fechas (week picker) pill

**Files:**
- Modify: `src/components/student-search-bar.tsx`
- Modify: `src/components/student-search-bar.test.tsx`

Add the week-grid calendar with row-based selection. Reference month is the month containing `REFERENCE_TODAY` (2026-05). Weeks entirely before today are disabled.

- [ ] **Step 1: Append failing tests for Fechas to the test file**

Append to `src/components/student-search-bar.test.tsx`:

```tsx
describe("StudentSearchBar — Fechas pill", () => {
  it("shows 'Próximos 30 días' placeholder when no week is selected", () => {
    render(<StudentSearchBar {...defaultProps} />);
    const trigger = screen.getByRole("button", { name: /Fechas/ });
    expect(trigger.textContent).toContain("Próximos 30 días");
  });

  it("opens the week-picker popover and calls onWeekChange with the row's Monday", () => {
    const onWeekChange = vi.fn();
    render(<StudentSearchBar {...defaultProps} onWeekChange={onWeekChange} />);

    fireEvent.click(screen.getByRole("button", { name: /Fechas/ }));

    // Pick the row that contains 2026-05-27 (Wed). Its Monday is 2026-05-25.
    const wedCell = screen.getByRole("gridcell", { name: "27" });
    fireEvent.click(wedCell);

    expect(onWeekChange).toHaveBeenCalledWith("2026-05-25");
  });

  it("displays the selected week range as 'DD MMM – DD MMM' in the trigger", () => {
    render(<StudentSearchBar {...defaultProps} weekStart="2026-05-25" />);
    const trigger = screen.getByRole("button", { name: /Fechas/ });
    expect(trigger.textContent).toMatch(/25 May.*31 May/);
  });

  it("calls onWeekChange(null) when 'Cualquier semana' is clicked", () => {
    const onWeekChange = vi.fn();
    render(<StudentSearchBar {...defaultProps} weekStart="2026-05-25" onWeekChange={onWeekChange} />);

    fireEvent.click(screen.getByRole("button", { name: /Fechas/ }));
    fireEvent.click(screen.getByRole("button", { name: "Cualquier semana" }));

    expect(onWeekChange).toHaveBeenCalledWith(null);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/components/student-search-bar.test.tsx`
Expected: FAIL — week-picker grid not rendered, no Fechas trigger formatting.

- [ ] **Step 3: Add week-picker logic and JSX**

In `src/components/student-search-bar.tsx`:

Replace the import line for icons with:

```tsx
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Users } from "lucide-react";
```

Add the import for date helpers below the existing imports:

```tsx
import { REFERENCE_TODAY, weekRangeFor } from "@/lib/dates";
```

Add these helpers above the component:

```tsx
const SHORT_MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

const pad2 = (value: number) => value.toString().padStart(2, "0");

const isoDateFromParts = (year: number, month: number, day: number) =>
  `${year}-${pad2(month + 1)}-${pad2(day)}`;

const formatRangeLabel = (start: string, end: string) => {
  const [, ms, ds] = start.split("-").map(Number);
  const [, me, de] = end.split("-").map(Number);
  return `${ds} ${SHORT_MONTHS[ms - 1]} – ${de} ${SHORT_MONTHS[me - 1]}`;
};

const monthGridStart = (year: number, month: number) => {
  const first = new Date(Date.UTC(year, month, 1));
  const jsDow = first.getUTCDay();
  const offset = (jsDow + 6) % 7;
  first.setUTCDate(first.getUTCDate() - offset);
  return first;
};

const todayDateOnly = REFERENCE_TODAY.slice(0, 10);
const todayWeek = weekRangeFor(todayDateOnly);
```

Replace the Fechas pill block (the `<div className="student-search-pill-segment">` for dates) with this expanded block:

```tsx
<div className="student-search-pill-segment">
  <button
    type="button"
    className="student-search-pill"
    aria-haspopup="dialog"
    aria-expanded={openPill === "dates"}
    onClick={() => setOpenPill((current) => (current === "dates" ? null : "dates"))}
  >
    <CalendarDays size={16} aria-hidden="true" />
    <span className="student-search-pill-label">
      <small>Fechas</small>
      {weekStart ? (
        <strong>{formatRangeLabel(weekStart, weekRangeFor(weekStart).end)}</strong>
      ) : (
        <strong className="muted">Próximos 30 días</strong>
      )}
    </span>
  </button>
  {openPill === "dates" && (
    <WeekPicker
      weekStart={weekStart}
      onWeekChange={(value) => {
        onWeekChange(value);
        setOpenPill(null);
      }}
    />
  )}
</div>
```

Also rename the destructured props (drop the `_` prefixes since they are now used):

```tsx
export function StudentSearchBar({
  marketCity,
  onMarketCityChange,
  weekStart,
  onWeekChange,
  participants: _participants,
  onParticipantsChange: _onParticipantsChange
}: StudentSearchBarProps) {
```

Add the `WeekPicker` component definition at the bottom of the file:

```tsx
type WeekPickerProps = {
  weekStart: string | null;
  onWeekChange: (value: string | null) => void;
};

function WeekPicker({ weekStart, onWeekChange }: WeekPickerProps) {
  const initialYear = weekStart ? Number(weekStart.slice(0, 4)) : Number(todayDateOnly.slice(0, 4));
  const initialMonth = weekStart ? Number(weekStart.slice(5, 7)) - 1 : Number(todayDateOnly.slice(5, 7)) - 1;
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);

  const monthName = `${["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"][month]} ${year}`;
  const start = monthGridStart(year, month);
  const rows: { mondayIso: string; days: { iso: string; day: number; inMonth: boolean; }[] }[] = [];
  for (let row = 0; row < 6; row += 1) {
    const monday = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + row * 7));
    const days = Array.from({ length: 7 }, (_, idx) => {
      const date = new Date(Date.UTC(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate() + idx));
      return {
        iso: isoDateFromParts(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
        day: date.getUTCDate(),
        inMonth: date.getUTCMonth() === month
      };
    });
    rows.push({
      mondayIso: isoDateFromParts(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate()),
      days
    });
  }

  const prev = () => {
    const date = new Date(Date.UTC(year, month - 1, 1));
    setYear(date.getUTCFullYear());
    setMonth(date.getUTCMonth());
  };

  const next = () => {
    const date = new Date(Date.UTC(year, month + 1, 1));
    setYear(date.getUTCFullYear());
    setMonth(date.getUTCMonth());
  };

  return (
    <div className="student-search-popover week-picker" role="dialog" aria-label="Seleccionar semana">
      <div className="week-picker-header">
        <button type="button" aria-label="Mes anterior" onClick={prev}>
          <ChevronLeft size={16} />
        </button>
        <strong>{monthName}</strong>
        <button type="button" aria-label="Mes siguiente" onClick={next}>
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="week-picker-grid" role="grid">
        <div className="week-picker-grid-head" role="row">
          {["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"].map((label) => (
            <span key={label} role="columnheader">{label}</span>
          ))}
        </div>
        {rows.map((row) => {
          const isCurrentWeek = row.mondayIso === todayWeek.start;
          const disabled = row.mondayIso < todayWeek.start && !isCurrentWeek;
          const selected = weekStart === row.mondayIso;
          return (
            <div
              key={row.mondayIso}
              role="row"
              className={`week-row ${selected ? "selected" : ""} ${disabled ? "disabled" : ""}`}
              onClick={() => {
                if (disabled) return;
                onWeekChange(row.mondayIso);
              }}
            >
              {row.days.map((day) => (
                <span
                  key={day.iso}
                  role="gridcell"
                  aria-disabled={disabled}
                  className={`week-cell ${day.inMonth ? "" : "outside"}`}
                >
                  {day.day}
                </span>
              ))}
            </div>
          );
        })}
      </div>
      <div className="week-picker-footer">
        <button type="button" onClick={() => onWeekChange(null)}>Cualquier semana</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/components/student-search-bar.test.tsx`
Expected: PASS (all city + dates tests).

- [ ] **Step 5: Commit**

```bash
git add src/components/student-search-bar.tsx src/components/student-search-bar.test.tsx
git commit -m "feat(search-bar): add Fechas week-picker pill"
```

---

## Task 5c: StudentSearchBar — Participantes stepper pill

**Files:**
- Modify: `src/components/student-search-bar.tsx`
- Modify: `src/components/student-search-bar.test.tsx`

- [ ] **Step 1: Append failing tests for Participantes**

Append to `src/components/student-search-bar.test.tsx`:

```tsx
describe("StudentSearchBar — Participantes pill", () => {
  it("shows 'Cualquiera' when participants is 1", () => {
    render(<StudentSearchBar {...defaultProps} />);
    const trigger = screen.getByRole("button", { name: /Participantes/ });
    expect(trigger.textContent).toContain("Cualquiera");
  });

  it("shows the number when participants is > 1", () => {
    render(<StudentSearchBar {...defaultProps} participants={3} />);
    const trigger = screen.getByRole("button", { name: /Participantes/ });
    expect(trigger.textContent).toContain("3 participantes");
  });

  it("increments and clamps participants to 6", () => {
    const onParticipantsChange = vi.fn();
    render(<StudentSearchBar {...defaultProps} participants={6} onParticipantsChange={onParticipantsChange} />);

    fireEvent.click(screen.getByRole("button", { name: /Participantes/ }));
    fireEvent.click(screen.getByRole("button", { name: "Aumentar participantes" }));

    expect(onParticipantsChange).not.toHaveBeenCalled();
  });

  it("decrements and clamps participants to 1", () => {
    const onParticipantsChange = vi.fn();
    render(<StudentSearchBar {...defaultProps} participants={1} onParticipantsChange={onParticipantsChange} />);

    fireEvent.click(screen.getByRole("button", { name: /Participantes/ }));
    fireEvent.click(screen.getByRole("button", { name: "Disminuir participantes" }));

    expect(onParticipantsChange).not.toHaveBeenCalled();
  });

  it("calls onParticipantsChange with n+1 when incrementing within range", () => {
    const onParticipantsChange = vi.fn();
    render(<StudentSearchBar {...defaultProps} participants={2} onParticipantsChange={onParticipantsChange} />);

    fireEvent.click(screen.getByRole("button", { name: /Participantes/ }));
    fireEvent.click(screen.getByRole("button", { name: "Aumentar participantes" }));

    expect(onParticipantsChange).toHaveBeenCalledWith(3);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/components/student-search-bar.test.tsx`
Expected: FAIL — stepper not implemented.

- [ ] **Step 3: Implement the participants pill**

In `src/components/student-search-bar.tsx`:

Update the destructured props (remove the `_` prefixes from `participants` and `onParticipantsChange`):

```tsx
export function StudentSearchBar({
  marketCity,
  onMarketCityChange,
  weekStart,
  onWeekChange,
  participants,
  onParticipantsChange
}: StudentSearchBarProps) {
```

Replace the existing Participantes pill block (`<div className="student-search-pill-segment">` for participants) with:

```tsx
<div className="student-search-pill-segment">
  <button
    type="button"
    className="student-search-pill"
    aria-haspopup="dialog"
    aria-expanded={openPill === "participants"}
    onClick={() => setOpenPill((current) => (current === "participants" ? null : "participants"))}
  >
    <Users size={16} aria-hidden="true" />
    <span className="student-search-pill-label">
      <small># Participantes</small>
      {participants > 1 ? (
        <strong>{participants} participantes</strong>
      ) : (
        <strong className="muted">Cualquiera</strong>
      )}
    </span>
  </button>
  {openPill === "participants" && (
    <div className="student-search-popover participant-stepper" role="dialog" aria-label="Cantidad de participantes">
      <div className="participant-stepper-row">
        <button
          type="button"
          aria-label="Disminuir participantes"
          disabled={participants <= 1}
          onClick={() => {
            if (participants > 1) onParticipantsChange(participants - 1);
          }}
        >
          –
        </button>
        <strong>{participants}</strong>
        <button
          type="button"
          aria-label="Aumentar participantes"
          disabled={participants >= 6}
          onClick={() => {
            if (participants < 6) onParticipantsChange(participants + 1);
          }}
        >
          +
        </button>
      </div>
      <button type="button" className="participant-stepper-reset" onClick={() => onParticipantsChange(1)}>
        Cualquier número de cupos
      </button>
    </div>
  )}
</div>
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/components/student-search-bar.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/student-search-bar.tsx src/components/student-search-bar.test.tsx
git commit -m "feat(search-bar): add Participantes stepper pill"
```

---

## Task 6: Wire CubeMap and StudentSearchBar into the App

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

This is the biggest task. The goal: lift state into `App`, swap topbar widgets when student, render `CubeMap` above the class list, route filter inputs through `filterStudentClasses` with the new signature, and reset selections appropriately. Existing tests in `App.test.tsx` that assert the old topbar (combobox "Seleccionar ciudad", button "Abrir filtros") must be updated to match the new pills.

- [ ] **Step 1: Update `App.test.tsx` to assert the new topbar shape**

In `src/App.test.tsx`, replace the entire `describe("student class filters", ...)` block (the one that contains `"moves quick filters into the filtros dropdown instead of static pills"`) with:

```tsx
describe("student search bar", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("replaces the legacy combobox and filtros menu with three search pills", () => {
    render(<App />);

    fireEvent.click(screen.getByText("Entrar como alumno").closest("button")!);

    expect(screen.queryByRole("combobox", { name: "Seleccionar ciudad" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Abrir filtros" })).not.toBeInTheDocument();

    expect(screen.getByRole("button", { name: /Ciudad/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Fechas/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Participantes/ })).toBeInTheDocument();
  });

  it("renders the cube map above the class list with one pin per cube in the city", () => {
    render(<App />);

    fireEvent.click(screen.getByText("Entrar como alumno").closest("button")!);

    expect(screen.getByRole("region", { name: "Mapa de cubos en Cúcuta" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Filtrar por Cubo Riviera/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Filtrar por Cubo Centro/ })).toBeInTheDocument();
  });

  it("filters the class list to the selected cube when its pin is clicked", () => {
    render(<App />);

    fireEvent.click(screen.getByText("Entrar como alumno").closest("button")!);

    const beforeClassCount = screen.getAllByRole("button", { name: /min ·/ }).length;
    fireEvent.click(screen.getByRole("button", { name: /Filtrar por Cubo Riviera/ }));

    expect(screen.getByText(/Cubo: Cubo Riviera/)).toBeInTheDocument();
    const afterClassCount = screen.getAllByRole("button", { name: /min ·/ }).length;
    expect(afterClassCount).toBeLessThan(beforeClassCount);
  });
});
```

Note: the class-card buttons in `StudentExperience` already contain `"... min · ..."` in their label paragraph; the `getAllByRole("button", { name: /min ·/ })` selector targets them by text content. Verify this still matches the markup after Task 6 Step 3.

- [ ] **Step 2: Run all tests to confirm the new test file fails (as expected) and identify all callers of the old `filterStudentClasses` signature**

Run: `npx vitest run`
Expected: FAIL. Several tests fail because `App.tsx` still imports `StudentClassFilterMenu`, `MarketCitySelect`, and calls `filterStudentClasses(database, marketCity, query, filters)` with the old signature.

- [ ] **Step 3: Update `src/App.tsx`**

a) **Replace the imports block** (lines 1-63 area) — remove `MarketCitySelect`, `StudentClassFilterMenu` and `StudentClassFilter` references, remove `Search` and `Badge` if they are no longer used in the surviving code, add the new components and `Cube`/`weekRangeFor`. Specifically:

- Remove the line `import { MarketCitySelect } from "@/components/market-city-select";`
- Remove the block `import { getStudentClassFilterLabel, StudentClassFilterMenu, type StudentClassFilter } from "@/components/student-class-filter-menu";`
- Add: `import { CubeMap } from "@/components/cube-map";`
- Add: `import { StudentSearchBar } from "@/components/student-search-bar";`
- Add: `import { CUBE_MAP_LAYOUTS } from "@/lib/map-layouts";`
- Add `weekRangeFor` to the `from "./lib/dates"` import: `import { REFERENCE_TODAY, weekRangeFor } from "./lib/dates";`
- Leave `Badge` import only if it's still used in the file (it's used in trainer/admin sections — check). If still used, keep it. Same for `Search`.

b) **Replace the `App` component body** (lines 93-172 area). The new body is:

```tsx
function App() {
  const [database, setDatabase] = useState<BiioDatabase>(() => loadDatabase());
  const [role, setRole] = useState<ActiveRole>("landing");
  const [profileRole, setProfileRole] = useState<ProfileRole>(null);
  const [marketCity, setMarketCity] = useState<MarketCity>("Cúcuta");
  const [weekStart, setWeekStart] = useState<string | null>(null);
  const [participants, setParticipants] = useState<number>(1);
  const [selectedCubeId, setSelectedCubeId] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  const updateDatabase = (next: BiioDatabase) => {
    setDatabase(next);
    saveDatabase(next);
  };

  const reset = () => {
    updateDatabase(resetDatabase());
    setRole("landing");
    setProfileRole(null);
    setMarketCity("Cúcuta");
    setWeekStart(null);
    setParticipants(1);
    setSelectedCubeId(null);
    setSelectedClassId(null);
  };

  const switchRole = (nextRole: ActiveRole) => {
    setRole(nextRole);
    setProfileRole(null);
  };

  const openProfile = (nextRole: Role) => {
    setRole(nextRole);
    setProfileRole(nextRole);
  };

  const changeMarketCity = (city: MarketCity) => {
    setMarketCity(city);
    setSelectedCubeId(null);
    setSelectedClassId(null);
  };

  const changeWeek = (next: string | null) => {
    setWeekStart(next);
    setSelectedClassId(null);
  };

  const changeParticipants = (next: number) => {
    setParticipants(next);
    setSelectedClassId(null);
  };

  const toggleCubeFilter = (cubeId: string) => {
    setSelectedCubeId((current) => (current === cubeId ? null : cubeId));
    setSelectedClassId(null);
  };

  return (
    <div className="app-shell">
      {role === "landing" ? (
        <Landing database={database} onEnter={switchRole} />
      ) : (
        <WorkspaceShell
          role={role}
          database={database}
          profileRole={profileRole}
          marketCity={marketCity}
          onMarketCityChange={changeMarketCity}
          weekStart={weekStart}
          onWeekChange={changeWeek}
          participants={participants}
          onParticipantsChange={changeParticipants}
          onSwitchRole={switchRole}
          onOpenProfile={openProfile}
          onReset={reset}
        >
          {profileRole ? (
            <ProfileExperience role={profileRole} database={database} updateDatabase={updateDatabase} />
          ) : (
            <>
              {role === "student" && (
                <StudentExperience
                  database={database}
                  updateDatabase={updateDatabase}
                  marketCity={marketCity}
                  weekStart={weekStart}
                  participants={participants}
                  selectedCubeId={selectedCubeId}
                  onToggleCubeFilter={toggleCubeFilter}
                  selectedClassId={selectedClassId}
                  onSelectClass={setSelectedClassId}
                />
              )}
              {role === "trainer" && <TrainerExperience database={database} updateDatabase={updateDatabase} />}
              {role === "admin" && <AdminExperience database={database} />}
            </>
          )}
        </WorkspaceShell>
      )}
    </div>
  );
}
```

c) **Replace the `WorkspaceShell` props and topbar** (line 554-668 area). The header swaps `MarketCitySelect` and the legacy `topbar-search` block for `<StudentSearchBar>`. New `WorkspaceShell`:

```tsx
function WorkspaceShell({
  role,
  database,
  profileRole,
  marketCity,
  onMarketCityChange,
  weekStart,
  onWeekChange,
  participants,
  onParticipantsChange,
  children,
  onSwitchRole,
  onOpenProfile,
  onReset
}: {
  role: Role;
  database: BiioDatabase;
  profileRole: ProfileRole;
  marketCity: MarketCity;
  onMarketCityChange: (city: MarketCity) => void;
  weekStart: string | null;
  onWeekChange: (next: string | null) => void;
  participants: number;
  onParticipantsChange: (next: number) => void;
  children: ReactNode;
  onSwitchRole: (role: ActiveRole) => void;
  onOpenProfile: (role: Role) => void;
  onReset: () => void;
}) {
  const unread = database.notifications.filter((item) => !item.read).length;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuUser = getPrimaryUser(database, role);

  const switchRole = (nextRole: ActiveRole) => {
    onSwitchRole(nextRole);
    setMenuOpen(false);
  };

  const openProfile = (nextRole: Role) => {
    onOpenProfile(nextRole);
    setMenuOpen(false);
  };

  const resetFromMenu = () => {
    onReset();
    setMenuOpen(false);
  };

  const showStudentSearch = role === "student" && !profileRole;

  return (
    <>
      <header className={`topbar ${showStudentSearch ? "with-search" : ""}`}>
        <div className="topbar-start">
          <button className="brand" onClick={() => onSwitchRole("landing")} aria-label="Volver al inicio">
            <span className="brand-mark">G</span>
            <span className="brand-word">Gymty</span>
          </button>
        </div>
        {showStudentSearch && (
          <StudentSearchBar
            marketCity={marketCity}
            onMarketCityChange={onMarketCityChange}
            weekStart={weekStart}
            onWeekChange={onWeekChange}
            participants={participants}
            onParticipantsChange={onParticipantsChange}
          />
        )}
        <div className="top-actions">
          <span className="notification-pill"><Bell size={15} /> {unread}</span>
          <div className="user-menu">
            <button
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Abrir menú de usuario"
              className="user-menu-button"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuUser ? <AvatarPhoto user={menuUser} decorative className="tiny" /> : <UserCircle size={22} />}
            </button>
            {menuOpen && (
              <div className="user-menu-popover" role="menu">
                <button
                  className="menu-summary menu-summary-button"
                  role="menuitem"
                  onClick={() => openProfile(role)}
                  aria-label={`Ver perfil de ${menuUser?.name ?? "perfil demo"}`}
                >
                  {menuUser ? <AvatarPhoto user={menuUser} className="small" /> : <span className="avatar small">BI</span>}
                  <div>
                    <strong>{menuUser?.name ?? "Perfil demo"}</strong>
                    <small>{role === "student" ? "Alumno" : role === "trainer" ? "Trainer" : "Admin"}</small>
                  </div>
                </button>
                <div className="menu-divider" />
                <button role="menuitem" onClick={() => switchRole("student")}>Alumno</button>
                <button role="menuitem" onClick={() => switchRole("trainer")}>Trainer</button>
                <button role="menuitem" onClick={() => switchRole("admin")}>Admin</button>
                <button role="menuitem" className="danger-menu-item" onClick={resetFromMenu}>
                  <RefreshCcw size={15} /> Reiniciar demo
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="workspace">{children}</main>
    </>
  );
}
```

d) **Replace `StudentExperience`** (lines 1009-1152 area):

```tsx
function StudentExperience({
  database,
  updateDatabase,
  marketCity,
  weekStart,
  participants,
  selectedCubeId,
  onToggleCubeFilter,
  selectedClassId,
  onSelectClass
}: {
  database: BiioDatabase;
  updateDatabase: (database: BiioDatabase) => void;
  marketCity: MarketCity;
  weekStart: string | null;
  participants: number;
  selectedCubeId: string | null;
  onToggleCubeFilter: (cubeId: string) => void;
  selectedClassId: string | null;
  onSelectClass: (classId: string | null) => void;
}) {
  const student = database.users.find((item) => item.id === "student-mariana")!;
  const weekEnd = weekStart ? weekRangeFor(weekStart).end : null;
  const layout = CUBE_MAP_LAYOUTS[marketCity];
  const cubesInCity = database.cubes.filter(
    (cube) => resolveCubeCity(cube.address, cube.city) === marketCity
  );

  const baseFilteredClasses = filterStudentClasses(database, {
    marketCity,
    weekStart,
    weekEnd,
    minFreeSpots: participants,
    cubeId: null
  });

  const filteredClasses = selectedCubeId
    ? baseFilteredClasses.filter((item) => item.cubeId === selectedCubeId)
    : baseFilteredClasses;

  const classCountByCubeId = baseFilteredClasses.reduce<Record<string, number>>((acc, item) => {
    acc[item.cubeId] = (acc[item.cubeId] ?? 0) + 1;
    return acc;
  }, {});

  const selectedClass = selectedClassId ? filteredClasses.find((item) => item.id === selectedClassId) : undefined;
  const cube = selectedClass ? database.cubes.find((item) => item.id === selectedClass.cubeId) : undefined;
  const trainerUser = selectedClass ? database.users.find((item) => item.id === selectedClass.trainerId) : undefined;
  const trainerProfile = selectedClass ? database.trainers.find((item) => item.userId === selectedClass.trainerId) : undefined;
  const reservation = selectedClass
    ? database.reservations.find((item) => item.classId === selectedClass.id && item.studentId === student.id)
    : undefined;

  const selectedClassCubeId = selectedClass?.cubeId ?? null;
  const activeCubeName = selectedCubeId
    ? cubesInCity.find((item) => item.id === selectedCubeId)?.name ?? null
    : null;

  const uploadProof = () => {
    if (!selectedClass) return;
    updateDatabase(
      createReservationWithProof(database, {
        classId: selectedClass.id,
        studentId: student.id,
        proofLabel: `comprobante-${student.name.toLowerCase().replace(/\s/g, "-")}.png`
      })
    );
  };

  return (
    <div className="experience-grid">
      <section className="panel wide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Alumno · {marketCity}</p>
            <h2>Descubre clases por barrio, hora y estilo.</h2>
          </div>
        </div>
        <CubeMap
          layout={layout}
          cubes={cubesInCity}
          activeCubeId={selectedCubeId}
          selectedCubeId={selectedClassCubeId}
          classCountByCubeId={classCountByCubeId}
          onCubeClick={onToggleCubeFilter}
        />
        {activeCubeName && (
          <div className="active-filter-badges">
            <Badge variant="secondary" className="active-filter-badge">
              Cubo: {activeCubeName}
              <button type="button" aria-label="Quitar filtro de cubo" onClick={() => selectedCubeId && onToggleCubeFilter(selectedCubeId)}>
                <X size={12} />
              </button>
            </Badge>
          </div>
        )}
        <div className="class-list">
          {filteredClasses.length === 0 && (
            <p className="empty-list muted">No hay clases en {marketCity} que coincidan con los filtros activos.</p>
          )}
          {filteredClasses.map((item) => {
            const itemCube = database.cubes.find((cubeItem) => cubeItem.id === item.cubeId);
            const trainer = database.users.find((user) => user.id === item.trainerId);
            const freeSpots = item.capacity - item.acceptedSpots - item.heldSpots;
            return (
              <button
                key={item.id}
                className={`class-card ${item.id === selectedClassId ? "selected" : ""}`}
                onClick={() => onSelectClass(item.id)}
              >
                <div>
                  <span className="status-chip amber">{item.trainingStyle}</span>
                  <h3>{item.title}</h3>
                  <p>{trainer?.name} · {itemCube?.neighborhood} · {item.durationMinutes} min · {money(item.studentPrice)}</p>
                </div>
                <b>{freeSpots} cupos</b>
              </button>
            );
          })}
        </div>
      </section>

      <section className={`panel detail-panel ${selectedClass ? "" : "detail-panel-empty"}`}>
        {selectedClass ? (
          <>
            <div className="image-banner">
              <Flame size={28} />
              <span>{selectedClass.trainingStyle}</span>
            </div>
            <div className="detail-title">
              <h2>{selectedClass.title}</h2>
              <button className="icon-button" aria-label="Favorito"><Heart size={18} /></button>
            </div>
            <p className="muted">{selectedClass.description}</p>
            <div className="facts-grid">
              <Fact icon={<MapPin size={16} />} label="Barrio" value={cube?.neighborhood ?? ""} />
              <Fact icon={<Clock size={16} />} label="Duración" value={`${selectedClass.durationMinutes} min`} />
              <Fact icon={<Users size={16} />} label="Cupos" value={`${selectedClass.capacity - selectedClass.acceptedSpots - selectedClass.heldSpots} disponibles`} />
              <Fact icon={<Star size={16} />} label="Trainer" value={`${trainerUser?.name} · ${trainerProfile?.rating}`} />
            </div>
            <div className="trainer-box">
              {trainerUser ? <AvatarPhoto user={trainerUser} /> : <div className="avatar">TR</div>}
              <div>
                <strong>{trainerUser?.name}</strong>
                <p>{trainerProfile?.bio}</p>
              </div>
            </div>
            <details open>
              <summary>Pago directo al trainer</summary>
              <p>{trainerProfile?.paymentDetails}</p>
            </details>
            <details>
              <summary>Equipo e instrucciones</summary>
              <p>{cube?.equipment.join(", ")}. {selectedClass.preparationNotes}</p>
            </details>
            <div className="reservation-box">
              <div>
                <span className={`status-chip ${reservation?.status === "accepted" ? "success" : "amber"}`}>
                  {reservation ? statusLabels[reservation.status] : "Sin reserva"}
                </span>
                <p>{reservation ? `Comprobante: ${reservation.proofLabel}` : "Sube un comprobante para reservar el cupo."}</p>
              </div>
              <button className="primary-button" onClick={uploadProof}>
                <FileUp size={17} /> {reservation ? "Re-subir comprobante" : "Subir comprobante"}
              </button>
            </div>
          </>
        ) : (
          <div className="detail-empty">
            <Search size={34} />
            <h2>Selecciona una clase</h2>
            <p className="muted">Elige una clase de {marketCity} para ver detalles, trainer y opciones de reserva.</p>
          </div>
        )}
      </section>
    </div>
  );
}
```

- [ ] **Step 4: Run all tests**

Run: `npx vitest run`
Expected: PASS (all tests including the new student-search-bar tests in `App.test.tsx`).

If type-check failures remain because removed imports (e.g., `Badge`, `Search`) are now unused, run `npx tsc -b --noEmit` to identify and clean them up. Keep `Badge` import — it is still used for `<Badge variant="secondary" ...>` in the active-filter chip above. Keep `Search` import — it is still used in the detail-empty state. Do not remove `useEffect` if unused after this rewrite — TypeScript will report it; if so, remove the import.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/App.test.tsx
git commit -m "feat(student): lift filter state, render CubeMap and StudentSearchBar"
```

---

## Task 7: Add styles for the map, pins, and search bar

**Files:**
- Modify: `src/styles.css`

This is a single styling pass — no TDD, just append a styles block at the end of the file. The classes follow existing conventions (`--orange`, `--line`, `--surface`, `--ink`, `--ink-muted`).

- [ ] **Step 1: Append the styles**

Append to the bottom of `src/styles.css`:

```css
/* Student topbar: align StudentSearchBar centrally */
.topbar.with-search { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 18px; }
.topbar.with-search > .topbar-start { justify-self: start; }
.topbar.with-search > .top-actions { justify-self: end; }

/* Student search pill group */
.student-search-pill-group { display: flex; align-items: stretch; justify-self: center; background: #fff; border: 1px solid var(--line); border-radius: 999px; box-shadow: 0 8px 24px rgba(83, 37, 8, .08); height: 56px; min-width: 0; max-width: min(680px, calc(100vw - 32px)); }
.student-search-pill-segment { position: relative; display: flex; }
.student-search-pill { background: transparent; border: 0; padding: 0 18px; display: inline-flex; align-items: center; gap: 10px; color: var(--ink); border-radius: 999px; cursor: pointer; min-width: 0; transition: background .15s ease; }
.student-search-pill:hover { background: #fff4e6; }
.student-search-pill[aria-expanded="true"] { background: #ffe2c4; }
.student-search-pill-label { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.15; min-width: 0; }
.student-search-pill-label small { font-size: 11px; color: var(--ink-muted); font-weight: 700; text-transform: none; letter-spacing: 0; }
.student-search-pill-label strong { font-size: 14px; color: var(--ink); }
.student-search-pill-label strong.muted { color: var(--ink-muted); font-weight: 700; }
.student-search-pill-divider { width: 1px; background: var(--line); align-self: center; height: 26px; }

/* Popovers anchored below each pill */
.student-search-popover { position: absolute; top: calc(100% + 10px); left: 0; min-width: 240px; background: #fff; border: 1px solid var(--line); border-radius: 18px; box-shadow: 0 20px 55px rgba(42, 18, 5, .18); padding: 10px; z-index: 50; }
.student-search-popover-item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 10px 12px; border: 0; background: transparent; text-align: left; color: var(--ink); font-weight: 700; border-radius: 12px; cursor: pointer; }
.student-search-popover-item:hover { background: #fff0dc; }
.student-search-popover-item.active { background: #fff0dc; color: var(--orange); }

/* Week picker */
.week-picker { width: 320px; padding: 14px; }
.week-picker-header { display: flex; align-items: center; justify-content: space-between; padding: 0 4px 10px; }
.week-picker-header button { background: transparent; border: 0; padding: 6px; cursor: pointer; color: var(--ink); border-radius: 8px; }
.week-picker-header button:hover { background: #fff0dc; }
.week-picker-grid-head { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0; padding: 0 2px 6px; }
.week-picker-grid-head span { text-align: center; font-size: 11px; color: var(--ink-muted); font-weight: 800; }
.week-row { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0; border-radius: 10px; cursor: pointer; padding: 4px 0; }
.week-row:hover:not(.disabled) { background: #fff0dc; }
.week-row.selected { background: #ffd7a8; }
.week-row.disabled { cursor: not-allowed; opacity: .35; }
.week-cell { display: grid; place-items: center; height: 34px; font-size: 13px; color: var(--ink); }
.week-cell.outside { color: #c9b09a; }
.week-picker-footer { display: flex; justify-content: flex-end; padding-top: 6px; }
.week-picker-footer button { background: transparent; border: 0; color: var(--orange); font-weight: 800; cursor: pointer; padding: 6px 8px; border-radius: 8px; }
.week-picker-footer button:hover { background: #fff0dc; }

/* Participants stepper */
.participant-stepper { width: 220px; }
.participant-stepper-row { display: flex; align-items: center; justify-content: space-between; padding: 6px 4px; }
.participant-stepper-row button { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line); background: #fff; font-size: 20px; line-height: 1; cursor: pointer; color: var(--ink); }
.participant-stepper-row button:disabled { opacity: .4; cursor: not-allowed; }
.participant-stepper-row strong { font-size: 18px; font-weight: 900; }
.participant-stepper-reset { display: block; margin: 6px 0 0; background: transparent; border: 0; color: var(--orange); font-weight: 800; cursor: pointer; padding: 6px 8px; border-radius: 8px; }
.participant-stepper-reset:hover { background: #fff0dc; }

/* Cube map */
.cube-map { position: relative; width: 100%; height: clamp(220px, 32vh, 320px); border-radius: 16px; overflow: hidden; background: #fff8f2; border: 1px solid var(--line); margin: 0 0 16px; }
.cube-map svg { width: 100%; height: 100%; display: block; }
.cube-pin { display: inline-flex; align-items: center; gap: 8px; padding: 6px 10px; background: #fff; border: 1px solid var(--line); border-radius: 999px; box-shadow: 0 6px 16px rgba(83, 37, 8, .14); cursor: pointer; color: var(--ink); transition: transform .12s ease, background .12s ease, border-color .12s ease, color .12s ease; line-height: 1; }
.cube-pin:hover { transform: scale(1.04); }
.cube-pin .cube-pin-label { display: inline-flex; flex-direction: column; gap: 1px; }
.cube-pin .cube-pin-label strong { font-size: 12px; font-weight: 900; }
.cube-pin .cube-pin-label span { font-size: 11px; color: var(--ink-muted); font-weight: 700; }
.cube-pin.selected { border-color: var(--orange); }
.cube-pin.selected .cube-pin-label strong { color: var(--orange); }
.cube-pin.active { background: var(--orange); border-color: var(--orange); color: #fff; transform: scale(1.06); }
.cube-pin.active .cube-pin-label span { color: rgba(255,255,255,.85); }
.cube-pin.empty { border-style: dashed; }
.cube-pin.empty .cube-pin-label span { color: var(--ink-muted); font-style: italic; }
.cube-pin-dot { fill: var(--orange); stroke: #fff; stroke-width: 2; }

/* Narrow viewport: stack pills vertically */
@media (max-width: 760px) {
  .topbar.with-search { grid-template-columns: 1fr; gap: 10px; }
  .student-search-pill-group { width: 100%; max-width: none; height: auto; flex-direction: column; border-radius: 22px; padding: 8px; }
  .student-search-pill { width: 100%; justify-content: flex-start; padding: 10px 14px; height: 56px; }
  .student-search-pill-divider { display: none; }
  .student-search-popover { left: 0; right: 0; }
}
```

- [ ] **Step 2: Run tests to confirm nothing broke**

Run: `npx vitest run`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/styles.css
git commit -m "style: add cube map, pin, and student search bar styles"
```

---

## Task 8: Delete obsolete components

**Files:**
- Delete: `src/components/market-city-select.tsx`
- Delete: `src/components/student-class-filter-menu.tsx`

These files are no longer imported anywhere. Verify before deleting.

- [ ] **Step 1: Confirm zero references**

Run: `grep -RE "market-city-select|student-class-filter-menu|MarketCitySelect|StudentClassFilterMenu|getStudentClassFilterLabel" --include='*.ts' --include='*.tsx' src/`
Expected: no output (zero matches).

If any matches surface, fix the offending caller before continuing.

- [ ] **Step 2: Delete the files**

```bash
rm src/components/market-city-select.tsx src/components/student-class-filter-menu.tsx
```

- [ ] **Step 3: Type-check and run all tests**

Run: `npx tsc -b --noEmit && npx vitest run`
Expected: PASS, no type errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove unused MarketCitySelect and StudentClassFilterMenu"
```

---

## Task 9: Build and manual verification

**Files:** none modified — verification step.

- [ ] **Step 1: Production build**

Run: `npm run build`
Expected: success, no TypeScript errors, no Vite build errors.

- [ ] **Step 2: Start the dev server in the background**

Run: `npm run dev` (background) — wait for the "Local: http://127.0.0.1:5173/" line.

- [ ] **Step 3: Verify in the browser**

Open http://127.0.0.1:5173, click "Entrar como alumno", and confirm each item:

- The topbar shows a centered three-segment pill: Ciudad · Fechas · # Participantes (no "Filtros" button, no free-text input, no separate city combobox).
- Below the topbar, the student panel shows a rectangular map at the top with two pins (Cubo Riviera, Cubo Centro) labeled with class counts.
- Clicking the Cubo Riviera pin: pin turns solid orange, class list narrows to that cube's classes, an "Cubo: Cubo Riviera ×" chip appears.
- Clicking the chip's × clears the filter; pin returns to neutral.
- Clicking the Fechas pill: a calendar appears; hovering a row highlights the full week; clicking a row updates the pill to read "DD May – DD May" and narrows the class list.
- Clicking "Cualquier semana" returns to "Próximos 30 días".
- Clicking # Participantes pill: stepper appears; `+` and `–` adjust 1..6, class list narrows when above 1.
- Selecting a class card: its cube's pin gets an orange ring (selected state).
- Switching city (Ciudad pill → Bucaramanga): map remounts to Bucaramanga layout with its two cubes; class list re-fits; previous cube filter cleared.

- [ ] **Step 4: Stop the dev server**

Kill the background dev-server process.

- [ ] **Step 5: Final commit (if any cleanup was needed)**

If no changes occurred during verification, skip. Otherwise:

```bash
git add -A
git commit -m "fix: manual verification adjustments"
```

---

## Self-review checklist

- [ ] Every spec section maps to at least one task:
  - Spec "Architecture / New files" → Tasks 3 (map-layouts), 4 (cube-map), 5a-c (student-search-bar).
  - Spec "Architecture / Edited files" → Task 6 (App.tsx), Task 2 (class-filters.ts), Task 1 (dates.ts), Task 7 (styles.css), Task 8 (deletions).
  - Spec "State" → Task 6 Step 3b.
  - Spec "Event flow" → Task 6 Step 3b (per-event helpers).
  - Spec "Search bar" pills → Tasks 5a, 5b, 5c.
  - Spec "Active filter chip" → Task 6 Step 3d.
  - Spec "Map" container, layouts, pin, visual states → Tasks 3, 4, 7.
  - Spec "Filtering rules" → Task 2.
  - Spec "Date helpers" → Task 1.
  - Spec "Accessibility" → Tasks 4, 5a-c (aria-labels, roles).
  - Spec "Testing" → Tasks 1-5 tests + Task 6 App.test.tsx update.
- [ ] No `TBD` / `TODO` / `implement later` placeholders.
- [ ] All code blocks in implementation steps contain complete, copy-paste-ready code.
- [ ] Type names are consistent (`CubeMapLayout`, `StudentClassFilterOptions`, `StudentSearchBarProps`, `CubeMapProps`).
- [ ] Tasks form a working incremental sequence — at the end of each commit, tests pass for everything implemented so far (Task 2 is the one explicit exception, called out at the bottom of the task).
