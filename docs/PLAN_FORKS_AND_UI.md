# Plan: fork comparison, wheel ordering, mullet (not started)

Backlog only. Do not implement until explicitly requested.

---

## 1. Wheel size dropdown ordering

**Goal:** Within the tire strip wheel-size selector, order entries **large to small** (by BSD, descending).

**Scope:**

- Apply inside each `<optgroup>` (Common Large, Common Small, Uncommon) and keep group structure.
- Custom (enter BSD) stays at the very bottom.
- No change to calculation logic; display order only.

**Files (likely):** `web/src/components/shared/TireMiniStrip.tsx` (sort `commonLarge`, `commonSmall`, `uncommon` by `bsdMm` desc).

---

## 2. Forks block (shared across all calculators)

**Goal:** Replace single fork fields in bike geometry with a **Forks** strip modeled after the tire mini-strip: shared state, per-fork cards, visibility toggles, hard cap of **4 forks**.

### 2.1 UX / layout

- New section title: **Forks (shared across all calculators)**.
- Place near bike geometry / pressure inputs (same hide/show region as today’s geometry box, or adjacent strip).
- **Fork A** is always the **basis fork** (baseline for deltas and trail comparisons).
- Forks labeled A, B, C, D (or Fork 1-4); max **4** slots; no add beyond four.
- Master **Active** filter and per-fork **show card** checkboxes (mirror tire strip behavior).
- Allow **hiding all** fork cards (all `showCard` false); geometry box toggle can hide entire Forks + Bike geometry block together or separately (decide in implementation; prefer one “Hide bike geometry / pressure / forks” or split toggles - document choice when building).

### 2.2 Per-fork fields (draft)

Each fork slot should carry at least what trail needs today, plus anything needed for future mullet work:

| Field | Notes |
|-------|--------|
| `id`, `label`, `color` | Same pattern as `TireSlot` |
| `isActive` | Include in calcs when active |
| `showCard` | UI visibility |
| `forkOffsetMm` | Rake / offset |
| `axleToCrownMm` (or equivalent) | For HTA / BB height delta vs basis (TBD exact model) |
| `htaDeg` override? | Optional per-fork HTA if fork length changes effective angle; **v1 assumption below** |

**Basis rule:** Fork A values are the reference frame. B/C/D show **delta vs Fork A** in results where useful.

### 2.3 State and persistence

- Extend `MeasurementsState` with `forks: ForkSlot[]` (length 4 fixed or sparse with max 4).
- CSV: `fork.{index}.*` rows (label, color, active, show_card, offset, axle_to_crown, etc.).
- Default state: Fork A populated from current `bike.forkOffsetMm` / `bike.htaDeg`; B-D inactive, hidden.
- Migrate: on import, if no fork rows, seed Fork A from legacy `bike.fork_offset` / `bike.hta`.

**Files (likely):** `web/src/state/types.ts`, `defaultState.ts`, `csvIO.ts`, new `ForkMiniStrip.tsx` or extend `FrameGeometryBox.tsx`, `measurementsStore.tsx`.

---

## 3. Trail calculator: multi-fork visualization and derived geometry

**Goal:** Trail tab compares **each active fork** against **Fork A**, with **stacked** diagrams (one panel per fork A/B/C/D), not only per-tire overlay on one fork.

### 3.1 Stacked visualizer

- New layout: vertical stack of `TrailDiagram` (or slim variant) - one row per active fork that has `showCard` + `isActive`.
- Each panel title: `Fork A trail`, `Fork B trail`, etc.
- Within each fork panel, keep current behavior: active tires overlay / trail per tire vs Tire A baseline (or vs Fork A + Tire A - pick one rule and document in UI).

### 3.2 Show HTA and BB height as changed by fork

For each fork row in Trail tab results, display:

- **Effective HTA** used for that fork’s trail calc
- **Effective BB height** used (respect measured BB override on bike if still global)

**V1 assumption (user left incomplete - fill in when implementing):**

> For now, assume **frame HTA and published BB drop are fixed on the bike**; fork swap changes trail only via **fork offset** and **axle-to-crown / wheel radius** path, OR assume a simple delta model:
>
> - `effectiveHtaDeg = bike.htaDeg` (unchanged) until mullet calculator exists, **or**
> - `effectiveHtaDeg = f(bike.htaDeg, forkAxleToCrown, baselineAxleToCrown)` if ATC differs per fork.
>
> - `effectiveBbHeightMm` = tire-derived BB height from baseline tire + same BB drop (current auto BB), optionally adjusted by `(forkATC - forkA_ATC) * cos(HTA)` or similar - **must be validated** before shipping numbers.

Mark all fork-induced HTA/BB numbers as **estimates** in Terminology / Disclaimer.

### 3.3 Calculation wiring

- `calculateTrailMm(od, hta, offset)` stays; call per (tire, fork) pair for active combinations.
- Results panel lines: trail mm, delta vs Fork A + Tire A baseline (define single baseline clearly).

**Files (likely):** `TrailTab.tsx`, `TrailDiagram.tsx`, `trail.ts`, possibly `bbGeometry.ts`.

---

## 4. Settings / Disclaimer note (mullet calculator)

Add short copy under Settings / Disclaimer (not Terminology unless also linked):

- We are working on a **mullet setup calculator** (different wheel sizes front/rear, fork/frame interactions).
- Current fork comparison is **front fork / geo only**; does not yet model full mullet chainstay clearance, dual wheel sizes, or independent rear triangle geo.

No functional mullet math in this phase - **disclaimer and plan only**.

---

## 5. Suggested implementation order

1. Wheel dropdown sort (small, isolated).
2. `ForkSlot` state + CSV + Fork mini-strip UI (max 4, basis Fork A, hide all).
3. Wire trail calc to loop forks; show HTA/BB per fork with documented v1 assumptions.
4. Stacked trail visualizer per fork.
5. Disclaimer / Terminology cross-links for mullet WIP.
6. Later epic: mullet calculator (separate plan).

---

## 6. Open questions (resolve before build)

- [ ] Exact formula for “HTA changed by fork” and “BB height changed by fork” in v1.
- [ ] Whether `bike.htaDeg` / `forkOffsetMm` move off `BikeMeasurements` entirely or duplicate on Fork A only.
- [ ] Trail baseline: Fork A + Tire A only, or best active pair.
- [ ] Whether inactive forks still appear in stacked viz when `showCard` is true but `isActive` is false.
- [ ] Single hide toggle for geometry + pressure + forks vs three toggles.

---

## 7. Out of scope for this plan

- Full mullet (mixed wheel sizes F/R) calculator.
- Rear triangle / chainstay length from fork change.
- Suspension fork travel and dynamic HTA.
- Catalog of OEM fork SKUs (manual entry per fork slot is enough for v1).
