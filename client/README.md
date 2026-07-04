# Pipeline Builder — Client

React + Vite frontend for the pipeline builder. See the [root README](../README.md) for the
full architecture, design decisions, and screenshots.

## Scripts

```bash
npm install
npm run dev       # dev server at http://localhost:5173 (proxies /api -> :8000)
npm run build     # production build -> dist/
npm run preview   # preview the production build
npm run lint      # eslint, zero warnings allowed
npm test          # vitest run (registry + text-parsing unit tests)
npm run test:watch
```

## Tests

Vitest covers the pure logic that backs the assessment requirements:

- `src/lib/text.test.js` — `{{variable}}` parsing and width clamping (Part 3).
- `src/features/pipeline/nodes/registry.test.js` — registry invariants (Part 1): unique
  types, ≥5 new nodes, well-formed fields/handles, and consistency between the definitions
  and the derived `nodeTypes` / toolbar maps, plus the Text node's dynamic handle behavior.
- `nodes/handles.test.js` — connection validation (typed handles, self-loops, direction).
- `store/pipelineStore.test.js` — id generation, edge dedup/self-loop, `removeNode`.
- **React Testing Library** — `useSubmitPipeline` lifecycle (loading/success/error),
  `ResultDialog` (DAG/cycle/error + close/retry/Escape), `ClearButton` two-step confirm,
  and Text node rendering a handle per `{{variable}}`.

## Stack

- **React 18** + **Vite 5**
- **ReactFlow 11** — canvas, nodes, edges
- **Zustand** — client state
- CSS custom properties (design tokens) + CSS Modules

## Adding a node type

1. Create `src/features/pipeline/nodes/definitions/<name>.js` exporting a definition object
   (`type`, `title`, `icon`, `accent`, `group`, `fields`, `handles`, and optionally
   `deriveHandles` / `getWidth`).
2. Import it into `src/features/pipeline/nodes/registry.js` and add it to `NODE_DEFINITIONS`.

That's it — the canvas `nodeTypes` and the toolbar palette are derived from the registry.

## Environment

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Backend origin in production | `/api` (dev proxy) |
