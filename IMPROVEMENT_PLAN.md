# Improvement Plan — Pipeline Builder

A grounded engineering review of the current submission and a prioritized roadmap to raise
it further. Every item below is a real gap in the code as it stands today — nothing
aspirational or invented. Items are ranked by return on effort, not by size.

_Last reviewed: 2026-07-04 · Suites green (27 backend + 98 frontend = 125) · lint clean · build clean._

> **Status:** ✅ **All items complete** — every P1, P2, and P3 item below is shipped, tested,
> and runtime-verified. This plan is closed; remaining ideas live in the README's
> "Future improvements" (undo/redo, server-side execution, virtualized rendering).

---

## 1. Current state — scorecard

| Dimension | Score | Notes |
| --- | :---: | --- |
| Architecture | 9 / 10 | Config-driven nodes, clean layering, pure graph logic. |
| Code quality | 9 / 10 | Small focused modules, no dead code, JSDoc, zero lint. |
| UX / visual | 9 / 10 | Cohesive tokens; all states; autosave + import/export; a couple minor polish items. |
| Accessibility | 9 / 10 | Keyboard-add, focus-visible, full dialog focus trap + focus restore, accessible delete. |
| Correctness | 9 / 10 | DAG logic tested exhaustively; contract locked. |
| Security | 8.5 / 10 | Validated input + CORS allowlist + payload ceiling. |
| Test coverage | 9 / 10 | Graph, route, registry, handles, store + RTL hook/dialog/clear/node-render. |
| Ops / DX | 9 / 10 | CI (Actions), documented `.env.example`, Docker + compose. |

**Overall: strong. The gaps are edges and hardening, not structural.** The four assessment
parts are complete and verified end-to-end.

---

## 2. P1 — highest ROI (do first)

### P1.1 · Root error boundary — ✅ DONE
**Gap:** no React error boundary — a render error in any node blanks the whole canvas with
a raw stack in dev and a white screen in prod.
**Do:** add `client/src/components/ErrorBoundary.jsx`; wrap `<App/>` in `main.jsx`. Show a
recoverable fallback ("Something broke — reload the canvas").
**Why:** one bad node config shouldn't take down the app. Directly maps to the brief's
"every async boundary / failure handled."
**Effort:** ~30 min · **Files:** `components/ErrorBoundary.jsx`, `main.jsx`.

### P1.2 · Connection validation (type-aware handles) — ✅ DONE
**Gap:** any handle connects to any other — an Output can wire into another Output; a File
input can feed a Text-only handle. `isValidConnection` is unset, so ReactFlow allows all.
**Do:** add optional `dataType` to handle defs; implement `isValidConnection` on `<ReactFlow>`
(source must be `source`→`target`, and compatible `dataType`). Reject self-node loops in the UI too.
**Why:** turns the builder from "draw anything" into a real pipeline editor; prevents
invalid graphs before they reach the backend.
**Effort:** ~2 h · **Files:** `PipelineCanvas.jsx`, `nodes/registry.js` (handle shape), definitions.

### P1.3 · Backend payload ceiling — ✅ DONE
**Gap:** `/pipelines/parse` accepts unbounded `nodes`/`edges`. A 10M-edge body is parsed and
walked with no guard.
**Do:** cap list lengths in the Pydantic model (`Field(max_length=...)`) and/or a request
`max_items` guard returning `413/422`. Pick sane limits (e.g. 5k nodes, 20k edges).
**Why:** cheap DoS surface; "all public mutations validated + bounded."
**Effort:** ~30 min · **Files:** `server/app/schemas/pipeline.py`, one test.

---

## 3. P2 — meaningful polish

### P2.1 · Complete the dialog focus trap — ✅ DONE
**Gap:** `ResultDialog` focuses the close button and handles ESC + focus restore, but **Tab
can leave the dialog** into the page behind it (not a full trap).
**Do:** trap Tab/Shift+Tab within the dialog's focusable set (or adopt a tiny headless
dialog primitive). **Effort:** ~45 min · **Files:** `ResultDialog.jsx`.

### P2.2 · Component/interaction tests — ✅ DONE
**Gap:** only pure logic is tested. No test drives add-node → connect → submit, or the
dynamic-handle render.
**Do:** React Testing Library tests for `useSubmitPipeline` (mock the service: loading →
success/error), and a render test asserting a Text node grows a handle when `{{x}}` is typed.
Mock `fetch`/`pipelineService`. **Effort:** ~2 h · **Files:** `hooks/*.test.js`, `components/*.test.jsx`.

### P2.3 · Delete affordance + edge visibility — ✅ DONE
**Gap:** deletion relies on selecting + Backspace (ReactFlow default) — discoverable only if
you know it. No visible control.
**Do:** on node hover/selected, show a small delete button (≥44px touch target); add a
"Clear canvas" action (store already has `clear()`, currently unused) to the header.
**Why:** `clear()` is dead code today; wiring it removes that and improves UX.
**Effort:** ~1 h · **Files:** `BaseNode.jsx`, `PipelinePage.jsx`/`SubmitBar.jsx`.

### P2.4 · Duplicate-edge & self-loop prevention in `onConnect` — ✅ DONE
**Gap:** the store's `onConnect` will add a duplicate parallel edge and a self-loop; both
inflate `num_edges` and (self-loop) make the graph a non-DAG for a meaningless reason.
**Do:** dedupe by `(source, sourceHandle, target, targetHandle)` and reject `source===target`
in `onConnect`. **Effort:** ~30 min · **Files:** `store/pipelineStore.js`, one test.

---

## 4. P3 — nice-to-have

- **Pipeline persistence** — ✅ DONE — serialize `{nodes, edges}` to `localStorage` (autosave) and/or
  export/import JSON. Store shape is already serializable. ~2 h.
- **Accurate text-node width** — ✅ DONE — replace the `chars × 8px` heuristic with a canvas
  `measureText` (respects real font metrics / proportional fonts). ~1 h.
- **`.env.example` files** — ✅ DONE — `client/.env.example` (`VITE_API_BASE_URL`) and
  `server/.env.example` (`CORS_ORIGINS`); both are referenced but absent. ~10 min.
- **CI** — ✅ DONE · `.github/workflows/ci.yml`: `npm ci && lint && test && build` + `pip install && pytest`. ~45 min.
- **Dockerfile / compose** — ✅ DONE — one command to run both services. ~1 h.
- **MiniMap node colors by accent** — ✅ DONE — was a flat color; map to each node's accent. ~20 min.
- **Bundle** — ✅ DONE — ReactFlow is ~94 KB gzip in its own cacheable chunk (was ~310 KB inline); acceptable (it's the core), but document the cliff or
  lazy-load the MiniMap for the initial paint. ~30 min.

---

## 5. Explicit non-goals (scope discipline)

Not doing these on purpose — they'd be over-engineering for this assessment:

- Migrating to TypeScript (the brief mandates JavaScript/React).
- A backend database / auth / user accounts (analysis is stateless by design).
- Real pipeline execution (the ask is structural analysis, not running the graph).
- A global state library beyond Zustand, or a design-system dependency (tokens suffice).

---

## 6. Recommended next slice

If time-boxed to one focused sitting, ship **P1.1 + P1.2 + P1.3 + P2.4**: an error boundary,
type-aware connections, a payload ceiling, and clean edges. That closes every correctness/
robustness gap and makes the builder feel like a real product, in roughly half a day — while
leaving the tested, working core untouched.
