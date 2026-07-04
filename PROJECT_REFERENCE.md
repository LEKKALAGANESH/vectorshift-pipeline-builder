# Project Reference — VectorShift Frontend Technical Assessment

Single source of truth for this repo: the distilled standards, skills, and codes from the
global `~/.claude/CLAUDE.md` that actually apply to a **React + ReactFlow drag-and-drop
pipeline builder** with a **Python/FastAPI** backend. Load this instead of re-reading the
1000-line global guide each session.

---

## 1. What this project is

A take-home assessment. Build a visual "pipeline builder" (nodes + edges on a ReactFlow
canvas), then wire it to a FastAPI backend that reports node/edge counts and whether the
graph is a DAG. Four parts — see `PLAN.md` for the build order.

- **Frontend:** `frontend/` — CRA + React 18 + `reactflow@11` + `zustand` store. Run: `npm i` then `npm start` (→ http://localhost:3000).
- **Backend:** `backend/main.py` — FastAPI. Run: `uvicorn main:app --reload` (→ http://localhost:8000).
- Stack is fixed by the brief: **JavaScript/React** frontend, **Python/FastAPI** backend.

---

## 2. Task classification

**L3 (Medium)** overall — 2–5 files, cross-cutting refactor (node abstraction touches every
node + the canvas). Per global rules that means: run the **Cognitive Loop + Calibration**
before finalizing. Part 1 (abstraction) is the L3 core; Parts 2–4 are L2 layered on top.
No L5 triggers (no auth/db/infra/public-API contract changes).

---

## 3. Auto-applied codes (from the /codes table)

Detected task types → codes applied silently throughout:

| Signal in this project | Codes |
| --- | --- |
| UI / frontend / design / UX | `WIREFRAME` + `/render` + `/optimize` + **UX checklists** |
| New app / prototype | `BLUEPRINT` + `PROTOTYPE` + `/shipit` |
| API / backend endpoint | `APIBUILD` + `ARCHITECT` + `/testit` |
| Refactor (node abstraction) | `REFACTOR` + `ARCHITECT` + `/shipit` |
| Every build edit | `L99` + `/shipit` + `REFACTOR` |
| Verify phase | `/testit` + `/blindspots` + runtime-verify |

Default backbone: **`L99` + `PARETO`** — max rigor on the 20% that matters (the abstraction
and the DAG check).

---

## 4. Useful skills for this repo

- **`superpowers:brainstorming`** — before designing the node-abstraction API (creative/design work).
- **`frontend-design`** — Part 2 styling: distinctive, non-templated visual direction.
- **`chrome-devtools-mcp:chrome-devtools`** / **`playwright`** — runtime-verify the drag-drop, resize, handles, and submit flow in a real browser.
- **`chrome-devtools-mcp:a11y-debugging`** — keyboard nav, contrast, focus, 44×44 targets on the toolbar + node controls.
- **`dataviz`** — only if a results/summary panel gets charts (optional).
- **`verify`** / **`superpowers:verification-before-completion`** — evidence before claiming any part done.
- **`context7`** — pull current `reactflow@11` API docs (Handle, useUpdateNodeInternals, node types) rather than guessing.

---

## 5. Non-negotiables that bite on THIS project

- **Functional completeness (evidence before done):** every node control, the resize, each
  dynamic `{{var}}` handle, and Submit must be **exercised in the running app** — not just
  read. Optimistic UI lies; confirm the backend actually returns `{num_nodes, num_edges, is_dag}`.
  Emit the verdict line per part.
- **Atomic responsiveness:** toolbar node-palette must not wrap/overflow on mobile
  (320/375/768/1024/1440). A wrapping toolbar action = P1. Nodes/canvas usable on touch.
- **`reactflow` handle gotcha:** when you add/remove handles dynamically (Part 3 variables),
  you **must** call `useUpdateNodeInternals(id)` or edges attach to stale positions. This is
  the #1 silent bug in this assessment.
- **DAG check (Part 4):** implement cycle detection server-side (Kahn's topological sort or
  DFS coloring). Validate the request body — nodes/edges are external input → parse/guard it.
  Return the exact contract shape `{num_nodes: int, num_edges: int, is_dag: bool}`.
- **CORS:** FastAPI needs `CORSMiddleware` allowing `http://localhost:3000` or the fetch
  fails silently. Explicit allowlist, never `*` loosely — but localhost dev origin is fine.
- **Error/async boundaries:** Submit must handle fetch failure (backend down) with a
  human-readable message, not a swallowed error or raw stack.
- **No dead code / no placeholder handlers:** the current `submit.js` button is inert — that
  is exactly the P1 "renders but not wired" defect to eliminate.
- **Motion:** any node hover/transition animates `transform`/`opacity` only; respect
  `prefers-reduced-motion` (opt-in motion, not the blanket reset).

---

## 6. Definition of Done (per the UX checklist)

- [ ] Node abstraction: adding a new node = one config object, no copy-paste of Handle/layout code
- [ ] 5 new demo nodes built on the abstraction
- [ ] Unified styling; consistent tokens (spacing/radius/color), not magic numbers
- [ ] Text node auto-resizes with content; `{{var}}` creates a live left Handle (updateNodeInternals called)
- [ ] Submit POSTs nodes+edges → alert shows num_nodes / num_edges / is_dag, friendly copy
- [ ] Backend computes counts + correct DAG detection; request validated; CORS set
- [ ] Responsive 320→1440, no toolbar wrap, touch targets ≥44px
- [ ] Empty/loading/error states for Submit; 0 new console errors
- [ ] `prefers-reduced-motion` respected; keyboard + focus-visible on all controls

---

## 7. Verify commands

```bash
# frontend
cd frontend && npm i && npm start          # http://localhost:3000
# backend (separate shell)
cd backend && uvicorn main:app --reload     # http://localhost:8000
# smoke the endpoint
curl -X POST http://localhost:8000/pipelines/parse -H "Content-Type: application/json" \
  -d '{"nodes":[],"edges":[]}'
```

Runtime-verify in a browser (chrome-devtools/playwright): drag each node, type a `{{x}}`
variable, connect handles, click Submit, confirm the alert values match the canvas.
