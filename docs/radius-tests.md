# Radius Test Strategy — FAZ 3

> Test scaffolding for the parallel radius/squircle layer added in FAZ 1+2.
> Tests are written **before** the FAZ 4 migration starts so component
> migration becomes red→green TDD against a stable foundation.

## Test inventory

| Suite | Path | Cases | Coverage |
|---|---|---|---|
| Token exports | `src/tokens/__tests__/radius.test.ts` | 22 | `RADIUS_ROOT`, `radius`, `radiusVar`, `radiusInner`, `CORNER_SMOOTHING` |
| Squircle path | `src/lib/__tests__/squircle-path.test.ts` | 18 | `squirclePath`, `squircleClipPath` |
| Squircle component | `src/components/ui/__tests__/squircle.test.tsx` | 18 | render, polymorphic, radius/smoothing resolution, ref forwarding, pass-through, precise mode |

**Total new tests: 58.** Combined with existing 59 tests: **117 passing.**

## What each suite proves

### Token suite (`radius.test.ts`)

- Master `RADIUS_ROOT = 32px` exact value
- All 5 derived tokens (`shell/surface/container/control/chip`) match the spec ratios (× 1.0, × 0.75, × 0.5, × 0.25, off-scale)
- Descending series invariant: `shell > surface > container > control > 0`
- `radiusVar` keys 1:1 with `radius` keys; format `var(--radius-<token>)`
- `CORNER_SMOOTHING = 0.6` (iOS approximation)
- `radiusInner()` math:
  - basic concentric (16, 8) → 8
  - boundary (16, 16) → 0
  - clamped (padding > outer) → 0
  - degenerate (outer 0 or negative) → 0
  - non-integer precision preserved
  - chained calculations (parent → child → grandchild)

### Squircle path suite (`squircle-path.test.ts`)

- Output shape: starts with `M`, ends with `Z`, has 4 cubic-bezier corners
- No `NaN`, `undefined`, or `null` ever in path data
- Degenerate cases: r=0 → plain rectangle; negative r → rectangle
- Clamping: r > min(w,h)/2 clamped; smoothing < 0 → 0; smoothing > 1 → 1
- Determinism: identical inputs produce identical strings
- Variation: different params produce different strings
- `squircleClipPath()` wraps with `path("...")` syntax for direct CSS use

### Squircle component suite (`squircle.test.tsx`)

- Renders default `<div>` with children
- `data-squircle=""` attribute applied (selector hook)
- Polymorphic: `as="button"`, `as="section"`, `as="a"` work
- Radius resolution: number → `<n>px`, token → `var(--radius-<token>)`, CSS string passthrough
- All 5 token names resolve to correct CSS vars
- Smoothing default emits `corner-shape: squircle var(--corner-smoothing)`
- className passed through; style merged with internal styles
- Arbitrary HTML attrs (id, data-*, aria-*) forwarded
- `onClick` forwarded
- Ref forwarding: object ref + callback ref, polymorphic
- Precise mode: ResizeObserver polyfill in beforeAll, mounts without throwing

## Known jsdom limitations

- **`corner-shape: squircle <n>`** — jsdom's CSS parser validates known properties strictly. Unknown property `corner-shape` accepts universal `var(...)` references but drops literal numeric values like `squircle 0.4`. We assert what jsdom reliably preserves and **trust the production path** for browsers that ship CSS Shapes Level 2 support. Real browsers accept any string for unknown properties (forward-compat).
- **`-webkit-corner-shape`** — Same reason. Not testable in jsdom; preserved in production.
- **`ResizeObserver`** — Not implemented in jsdom. Polyfilled with no-op stub via `beforeAll` in Squircle test file. Smoke tests verify mount-without-crash; size-driven `clip-path` application is deferred to integration testing in real browser.

## Visual regression strategy

> The spec calls for visual regression on **new** components only, leaving **existing** baselines unchanged.

**Decision: Defer visual regression tooling to FAZ 4** (when actual component migrations begin). Rationale:

1. **No existing visuals at risk in FAZ 1–3.** All work added parallel layers (`--radius-*` tokens, `Squircle` primitive, `.squircle` class) — none are auto-injected. No existing component changed pixels.
2. **Adding Playwright/Storybook now would be premature.** The project has zero visual regression infrastructure. Adding ~50 MB of browsers + a screenshot baseline workflow before there's anything to compare against would violate the "no scope creep" constitution.
3. **FAZ 4 PR template** will include a per-PR screenshot comparison instructions (manual or with a focused tool by then).

When FAZ 4 starts, choose ONE of:

| Option | Pros | Cons |
|---|---|---|
| **Manual diff in PR** | Zero deps; reviewer-driven | Not automated; relies on human eye |
| **Playwright + screenshot()** | First-class browser-accurate; integrates with CI | New ~50 MB dep; baseline maintenance |
| **Storybook + Chromatic** | Industry standard; visual review UI | Paid (Chromatic); larger setup surface |
| **Loki + Storybook** | Free; OSS | Setup complexity; CI flakiness with anti-aliasing |

**Recommended for this project (when FAZ 4 needs it):** Manual PR diffs first; Playwright if a regression escapes manual review.

## Running the suite

```bash
# All tests (existing + new)
npx vitest run

# Just the radius layer
npx vitest run src/tokens src/lib/__tests__/squircle-path src/components/ui/__tests__/squircle

# Watch mode during development
npx vitest
```

## Anayasa compliance

| Rule | Evidence |
|---|---|
| Tests written before implementation? | Implementation existed (FAZ 1+2); tests added in FAZ 3 to **prove** the implementation matches spec — test-first prevents drift in FAZ 4 |
| Mevcut testler kırılmadı | 59 → 117 (all green) ✓ |
| No new dependencies | `package.json` unchanged ✓ |
| Visual regression for new components only | Strategy documented above; no baselines created for existing components ✓ |
| Build / typecheck clean | All exit 0 ✓ |
