# PLAN — VectorShift Assessment (production-grade rebuild)

## Question (true intent)
`frontend/` and `backend/` can't be renamed (EPERM — folder locked). Build the whole
assessment fresh in **new** folders `client/` (React) and `server/` (FastAPI), to the
top-1% bar in `prompt.txt`. Leave the originals untouched as reference.

## Answer (chosen approach & key decisions)
- **client/** = Vite + React 18 + reactflow@11 + zustand. Vite over deprecated CRA (senior signal, faster DX).
- **Config-driven node system** (Part 1): a single `BaseNode` + `createNodeType` factory renders any node from a declarative definition (`title`, `accent`, `fields[]`, `handles[]`, optional `deriveHandles`/`Body`). New node = one config file registered in one registry. 4 originals ported + 5 new (Filter, Math, API, Note, Conditional) to showcase flexibility.
- **Design tokens** (Part 2): CSS custom properties (color/space/radius/shadow/motion) + CSS Modules per component. Dark SaaS palette, per-category node accents. `prefers-reduced-motion` opt-in.
- **Text node** (Part 3): autosizing textarea (height) + width growth clamped; `deriveHandles` parses `{{ validIdentifier }}`, dedupes → one left target Handle each; `useUpdateNodeInternals` on handle-set change (the critical bug).
- **Backend** (Part 4): layered FastAPI (routers/schemas/services), Pydantic v2 validation, CORS, Kahn's-algorithm DAG detection. Exact contract `{num_nodes, num_edges, is_dag}`. Frontend `SubmitBar` → service → accessible **ResultDialog** (not raw window.alert) showing the three values; full loading/error/success states.
- Stay **JavaScript/React** per the brief's explicit constraint; JSDoc for type intent.

## Implementation (I own all writes serially; no git worktrees available)
- **Lane S — server/**: main.py, requirements.txt, README, app/core/config.py, app/schemas/pipeline.py, app/services/graph.py, app/api/routes/pipelines.py
- **Lane C1 — scaffold+design system**: package.json, vite.config.js, index.html, .gitignore, eslint, main.jsx, App.jsx, styles/tokens.css, styles/globals.css
- **Lane C2 — node abstraction**: components/nodes/{BaseNode,NodeField,AutoResizeTextarea}, components/ui/{Button,Icon}, lib/text.js
- **Lane C3 — pipeline domain**: store/pipelineStore.js, nodes/definitions/*.js (9), nodes/registry.js, hooks/{useVariableHandles,useSubmitPipeline}, services/pipelineService.js
- **Lane C4 — pipeline UI**: PipelinePage, components/{PipelineToolbar,DraggableNode,PipelineCanvas,SubmitBar,ResultDialog}
- **Lane D — docs**: root README.md

## Verify
server: uvicorn + curl DAG (acyclic+cyclic). client: npm i && build && dev → drive in browser (drag nodes, `{{x}}` handle, connect, Submit→dialog). 0 console errors, responsive 320→1440.
