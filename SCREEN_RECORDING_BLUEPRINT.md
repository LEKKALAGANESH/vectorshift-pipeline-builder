# Screen Recording Blueprint — Pipeline Builder

**VectorShift Frontend Technical Assessment · walkthrough video script**

- **Target length:** 3–5 minutes (aim for 4).
- **File name:** `Ganesh_Lekkala_screenrecording.mp4`
- **Resolution:** 1920×1080, 30 FPS. Browser + editor zoomed to ~125–150% so everything is readable.
- **How to use this:** **Show** = what's on your screen. **Mention** = what you say out loud. Don't read it word-for-word — use it as a prompt and speak naturally in your own words.

---

## Pre-flight checklist (before you hit record)

1. **Start the backend** — terminal 1:
   ```bash
   cd server
   .venv\Scripts\activate            # Windows  (source .venv/bin/activate on macOS/Linux)
   uvicorn main:app --reload         # → http://localhost:8000/docs
   ```
2. **Start the client** — terminal 2:
   ```bash
   cd client
   npm install                       # first run only
   npm run dev                       # → http://localhost:5173
   ```
3. Open `http://localhost:5173` in a **fresh / incognito** window so the canvas starts **empty** (the app autosaves to `localStorage`).
4. Open **VS Code** on the side with these files pre-opened as tabs, in this order:
   `definitions/text.js` → `registry.js` → `createNodeType.jsx` → `BaseNode.jsx` → `services/graph.py`.
5. Close notifications, extra tabs, and anything personal. Hide the bookmarks bar.
6. Have this text ready to paste into the Text node: `Hello {{ name }}, your score is {{ score }}`.

> Keep the mouse slow and deliberate. Record in one take if you can; otherwise cut on the scene boundaries below.

---

## 0:00 – 0:20 — Introduction

**Show:** the empty canvas ("Build your pipeline" empty state).

**Mention:**

> "Hi, I'm Ganesh. This is my submission for the VectorShift Frontend Technical Assessment. I built **Pipeline Builder** — a visual editor where you drag nodes onto a canvas, wire them together, and validate the graph against a Python backend. It's built with **React and Vite** on the frontend, **Zustand** for state, and **FastAPI** on the backend. In this video I'll demo the app, then walk through the architecture."

---

## 0:20 – 1:30 — Part 1: Node abstraction _(the headline)_

**Show:** dragging nodes from the left palette onto the canvas.

1. Drag an **Input** node, then **LLM**, then **Output**. (Watch the Nodes counter climb top-right.)
2. Point at the palette — **9 node types**, grouped by category.
3. Drag these to show the abstraction handles very different shapes: **Math** (multi-input), **Condition** (multi-output), **Note** (no handles), **API Request** (multiple fields).
4. `Tab` to a palette item and press **Enter** — a node appears without dragging.

**Mention:**

> "Part one asked for an abstraction so that creating new nodes is cheap. Every node here is a **declarative config object**, not a hand-written component. There are nine types — you can see the range: multi-input, multi-output, one with no handles at all. The same engine renders all of them. It's also keyboard-accessible — I can focus a node and press Enter to add it."

**Show:** switch to VS Code — `registry.js`, then `definitions/text.js`.

**Mention:**

> "Here's why it's cheap. A node is just this config object — a title, an icon, its fields, its handles. To register a new one, I add a single line to this array. All the shared layout, handle positioning, and store wiring lives once in the `BaseNode` component and the `createNodeType` factory — nothing is copy-pasted."

---

## 1:30 – 2:30 — Part 3: Text node logic _(the "wow" moment)_

**Show:** a Text node on the canvas, cursor in its text field.

1. Type slowly: `Hello ` then `{{ name }}`. The instant `}}` closes, a **handle labeled `name`** appears on the left edge.
2. Keep typing `, your score is {{ score }}` — a **second handle `score`** appears.
3. Delete the `{{ score }}` text — the `score` handle **disappears**.
4. Paste a long line, then press Enter a few times — the node **grows** to fit.
5. Connect an Input node's output to the Text node's `name` handle.

**Mention:**

> "Part three is the Text node, with two behaviors. First — when I type a variable in double curly braces, it becomes a live **input handle**. Watch — `{{ name }}`, and there's the handle, created as I type. Remove the reference and the handle disappears. Only valid JavaScript variable names count. Second — the node **resizes to fit its content**: the width grows with the longest line up to a limit, and the height grows as I add rows. The width is measured with real font metrics, not a rough guess."

---

## 2:30 – 3:00 — Part 2: Styling & design system

**Show:** the full populated canvas.

1. **Hover** a node (lift effect), then **click** to select it (accent ring).
2. Point at the **minimap** bottom-right — nodes tinted by category.
3. Briefly **resize the browser narrow** (or open responsive mode at ~375px) for two seconds.

**Mention:**

> "Part two was styling. It's a cohesive dark design system driven by **design tokens** — colors, spacing, radius, and motion as CSS variables — so everything stays consistent and each node category has its own accent. It's responsive and accessible: focus rings on every control, 44-pixel touch targets, and animations that respect reduced-motion preferences."

---

## 3:00 – 4:00 — Part 4: Backend integration _(the payoff)_

**Show:** your full pipeline and the **Submit Pipeline** button top-right.

**Valid graph first:**

1. Point at the live **Nodes / Edges** counter.
2. Click **Submit Pipeline** — show the loading spinner ("Analyzing…").
3. The result dialog opens: **"Valid pipeline"**, with Nodes, Edges, and **Is DAG: Yes**.
4. Press **Escape** to close it (focus returns to the button).

**Now a cycle:** 5. Wire a loop (e.g. A → B → C → A). 6. Click **Submit** again — dialog shows **"Cycle detected", Is DAG: No**.

**Mention:**

> "Part four connects the frontend to the backend. Submit serializes the graph and sends it to the FastAPI endpoint, which counts the nodes and edges and runs **Kahn's algorithm** to check whether the graph is a **directed acyclic graph**. The result comes back in an accessible dialog — a proper focus-managed modal, not a browser `alert`. This pipeline is valid. Now I'll add a cycle and resubmit — and it correctly reports it's **not** a DAG, and tells the user how to fix it."

**Show:** VS Code — `services/graph.py`.

**Mention:**

> "The DAG check is a pure, fully-tested function — no framework code mixed in — so it's easy to test and reason about."

_(Optional — kill the backend terminal, click Submit, show the friendly "Is the backend running?" error with a Try-again button. Mention: "Every request also has proper loading and error states.")_

---

## 4:00 – 4:40 — Engineering decisions

**Show:** stay in VS Code, glance at the folder structure (`components/`, `features/pipeline/`, `services/`, `store/`, `lib/`).

**Mention:**

> "A few decisions worth calling out. I used **Zustand** instead of Redux — it gives me global state with far less boilerplate. API calls go through a **service layer** using native `fetch`, so components never talk to the network directly. The project's in **JavaScript with JSDoc**, as the brief asked, and I validate the backend's response shape at runtime to stay safe without TypeScript. Styling is **CSS Modules** so styles stay locally scoped and never collide. And the whole thing is organized by responsibility — presentational components, the pipeline feature, services, and store are cleanly separated so it's easy to extend."

_(Optional: `cd client && npm test` → "It's covered by tests — 98 passing — and the production build is clean.")_

---

## 4:40 – 5:00 — Closing

**Show:** end back on the finished, styled canvas.

**Mention:**

> "That's Pipeline Builder — all four parts of the assessment, from the node abstraction to the backend DAG validation. Thank you for reviewing my submission; I appreciate your time and look forward to your feedback."

---

## Final checklist — don't stop recording until each is on screen

- [ ] Intro with your name + tech stack (React/Vite, Zustand, FastAPI)
- [ ] **Part 1** — dragged several node types, showed 9 types + keyboard-add, flashed `registry.js` + factory
- [ ] **Part 3** — `{{ variable }}` creates a handle live; deleting it removes the handle; node auto-resizes
- [ ] **Part 2** — hover/select, category accents, minimap, responsive at narrow width
- [ ] **Part 4** — Submit → loading → **valid DAG** dialog, then **cycle → not a DAG** dialog
- [ ] Engineering decisions (Zustand, fetch service layer, JS+JSDoc, CSS Modules)
- [ ] Professional closing

## Delivery

- Export **.mp4** (H.264, 1080p), named `Ganesh_Lekkala_screenrecording.mp4`.
- Trim dead air at the start and end; keep the final cut **under 5 minutes**.
- Recording tools: **OBS Studio** (free) or Windows **Game Bar** (`Win+G`); **Loom** also works and gives an instant share link.
