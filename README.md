# Pipeline Builder

A visual pipeline editor — drag nodes onto a canvas, wire them together, and validate the
graph against a Python backend. Built for the VectorShift frontend technical assessment.

> **Production rebuild.** The assessment shipped a `frontend/` (Create React App) and
> `backend/` (FastAPI stub). This repo reimplements the full assignment to a
> production bar in **`client/`** (Vite + React) and **`server/`** (layered FastAPI).
> The original `frontend/` folder is left untouched for reference.

![Canvas](docs/01-canvas.png)

---

## Table of contents

- [Features](#features)
- [Architecture](#architecture)
- [Folder structure](#folder-structure)
- [Getting started](#getting-started)
- [Design decisions & tradeoffs](#design-decisions--tradeoffs)
- [Accessibility](#accessibility)
- [Deployment](#deployment)
- [Future improvements](#future-improvements)

---

## Features

The assessment has four parts; each is implemented as a first-class capability.

### 1 · Node abstraction
Every node is a **declarative configuration object**, not a bespoke component. A single
`BaseNode` renders the header, fields, and handles; a `createNodeType` factory wires the
store and ReactFlow internals. Adding a node is one config file + one line in the registry —
no copy-pasted layout, handle, or state code.

Nine node types ship: the four originals (**Input, Output, LLM, Text**) plus five that
showcase the abstraction's range — **Filter, Math, API Request, Condition, Note** — covering
single/multi-input, multi-output, zero-handle, and dynamic-handle shapes.

### 2 · Styling
A cohesive dark SaaS design system: **design tokens** (color, spacing, radius, shadow,
motion) drive every surface via CSS custom properties, with CSS Modules for scoped
component styles. Per-category node accents, themed ReactFlow chrome (controls, minimap,
edges), hover/focus/selected states, and motion that respects `prefers-reduced-motion`.

### 3 · Text node logic
The Text node grows to fit its content (width clamps to a max; the textarea auto-grows its
height), and any `{{ variableName }}` reference becomes a live left-side input handle,
created and removed as you type.

![Dynamic handles](docs/02-dynamic-handles.png)

### 4 · Backend integration
Submit serializes the graph to `POST /pipelines/parse`. The backend validates the payload,
counts nodes and edges, and runs **Kahn's algorithm** to determine whether the graph is a
DAG. The result is surfaced in an accessible, focus-managed dialog (a polished replacement
for `window.alert`) with full loading / success / error states.

![Result dialog](docs/03-result-dialog.png)

### Persistence

The canvas autosaves to `localStorage` (via zustand `persist`) and restores on reload, and
pipelines can be **exported to** / **imported from** a versioned JSON file. Imports validate
the document and rebuild id counters so freshly added nodes never collide with imported ones.

---

## Architecture

```
┌──────────────────────────── client (React) ────────────────────────────┐
│                                                                          │
│  PipelinePage ── ReactFlowProvider                                       │
│    ├─ PipelineToolbar ─ registry ─┐                                      │
│    ├─ PipelineCanvas ─────────────┤                                      │
│    │     nodeTypes ← createNodeType(definition) ← BaseNode (presentational)
│    └─ SubmitBar ─ useSubmitPipeline ─ pipelineService ──HTTP──┐          │
│                                                               │          │
│  usePipelineStore (zustand)  ← single source of client state  │          │
└───────────────────────────────────────────────────────────────┼─────────┘
                                                                 │
┌──────────────────────────── server (FastAPI) ─────────────────▼─────────┐
│  routes/pipelines ─ schemas/pipeline (Pydantic) ─ services/graph (Kahn)  │
└──────────────────────────────────────────────────────────────────────────┘
```

**Layering rules:** presentational components know nothing about the store or transport;
the store holds client state only; server state lives with the component that requests it;
the service module is the only code that knows the backend URL and shape. Backend graph
logic is pure and IO-free.

---

## Folder structure

```
client/
  src/
    components/            # generic, reusable building blocks
      nodes/               #   BaseNode, NodeField, AutoResizeTextarea
      ui/                  #   Button, Icon
    features/pipeline/     # the pipeline domain (self-contained feature)
      components/          #   Toolbar, Canvas, DraggableNode, SubmitBar, ResultDialog
      nodes/               #   node abstraction + registry
        definitions/       #     one config file per node type
        createNodeType.jsx #     factory: definition -> ReactFlow component
        registry.js        #     the single place a node is registered
      hooks/               #   useAddNode, useSubmitPipeline
      services/            #   pipelineService (API client)
      store/               #   pipelineStore (zustand)
    lib/                   # pure utilities (text parsing)
    styles/                # tokens.css + globals.css

server/
  app/
    api/routes/            # HTTP routes
    schemas/               # Pydantic request/response contracts
    services/              # graph algorithms (Kahn's DAG check)
    core/                  # config (CORS, settings)
  main.py                  # app assembly + middleware
```

---

## Getting started

Two processes: the FastAPI server and the Vite client.

### Server

```bash
cd server
python -m venv .venv
# Windows: .venv\Scripts\activate   ·   macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload            # http://localhost:8000  (docs at /docs)
```

> Requires Python 3.10–3.12 (prebuilt `pydantic-core` wheels). On 3.13+ install Rust or use a 3.12 interpreter.

### Client

```bash
cd client
npm install
npm run dev                          # http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:8000`, so no CORS or hardcoded
host is needed in development. Other scripts: `npm run build`, `npm run preview`,
`npm run lint`.

The production build splits vendors into cacheable chunks — `react` (~45 KB gzip),
`reactflow` (~31 KB gzip), and `vendor` — leaving the app chunk ~10 KB gzip, so a deploy that
only touches app code doesn't invalidate the large, stable ReactFlow chunk.

### Tests

```bash
cd server && pip install -r requirements-dev.txt && pytest   # 27 tests: DAG service + route contract
cd client && npm test                                        # 78 tests: logic + RTL component/hook tests
```

Coverage targets the pure logic behind the assessment: `services/graph` (DAG detection) and
the `/pipelines/parse` contract on the backend; the node registry (Part 1) and
`{{variable}}` parsing (Part 3) on the frontend.

---

## Design decisions & tradeoffs

| Decision | Why | Tradeoff |
| --- | --- | --- |
| **Config-driven nodes** (`definition` → factory → `BaseNode`) | The assessment's core ask: make new nodes cheap and styling uniform. New node = one object. | One layer of indirection to learn; pays off by the second node. |
| **Vite** instead of Create React App | CRA is deprecated/unmaintained; Vite is faster and the current standard. | Diverges from the provided CRA scaffold (intentional). |
| **JavaScript, not TypeScript** | The brief explicitly requests JavaScript/React. JSDoc documents intent. | No compile-time type safety; mitigated by runtime response validation. |
| **Kahn's algorithm** for DAG detection | O(V+E), and the topological pass reads clearly. | None meaningful at this scale. |
| **Accessible dialog** over `window.alert` | `alert` is inaccessible and blocks the thread; a dialog is on-brand and screen-reader friendly. | More code (focus management, ESC, backdrop). |
| **Vite `/api` proxy** | Client stays same-origin in dev; backend host lives in one config. | Production needs `VITE_API_BASE_URL`. |
| **Zustand** with per-field selectors | Minimal boilerplate; selectors avoid needless re-renders. | Global store discipline required (kept to client state only). |

---

## Accessibility

- Full keyboard path: palette items are focusable buttons — **Enter/Space adds a node**, so
  the builder is usable without a pointer or drag.
- Visible `:focus-visible` rings on every control; dialog traps initial focus, closes on
  **Escape** or backdrop click, and restores focus to the trigger.
- Semantic landmarks (`header`, `main`, `aside`), labelled controls, `role="dialog"` with
  `aria-modal`/`aria-labelledby`.
- Touch targets ≥ 44×44px on coarse pointers; hover affordances gated behind
  `@media (hover: hover)`.
- Motion is opt-in and disabled under `prefers-reduced-motion`.

![Mobile](docs/04-mobile.png)

---

## Deployment

### Docker (whole stack)

```bash
docker compose up --build
# Client (nginx) → http://localhost:8080   ·   API → http://localhost:8000/docs
```

nginx serves the built client and proxies `/api/*` to the FastAPI service, so the browser
talks to a single origin. Configure via env: `.env.example` files document `VITE_API_BASE_URL`
(client) and `CORS_ORIGINS` (server).

### Manual

- **Client:** `npm run build` → static `dist/` (any static host: Vercel, Netlify, S3/CloudFront). Set `VITE_API_BASE_URL` to the backend origin.
- **Server:** run `uvicorn main:app` behind a process manager (or use the provided `Dockerfile`). Set `CORS_ORIGINS` to the deployed client origin(s).

### CI

`.github/workflows/ci.yml` runs on every push/PR: the client job does `npm ci → lint → test →
build`; the server job runs `pytest` on Python 3.12.

---

## Future improvements

- Undo/redo and shareable-URL pipelines (autosave + JSON import/export already ship).
- Server-side execution of pipelines, not just structural analysis.
- More granular handle data types (currently `text` / `number` / `any`).
- Virtualized rendering for very large graphs.
- Canvas `measureText`-based node sizing (replacing the char-count width heuristic).
```
