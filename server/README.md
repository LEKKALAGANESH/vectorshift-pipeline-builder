# Pipeline Builder — Server

FastAPI backend that analyzes a submitted pipeline graph. See the
[root README](../README.md) for the full architecture.

## Run

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate   ·   macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload      # http://localhost:8000
```

Interactive API docs at `http://localhost:8000/docs`.

## Tests

```bash
pip install -r requirements-dev.txt
pytest
```

- `tests/test_graph.py` — Kahn's-algorithm DAG detection across chains, branches,
  disconnected components, cycles, self-loops, dangling/parallel edges, and 1000-node graphs.
- `tests/test_pipelines_route.py` — locks the `/pipelines/parse` response contract
  (counts, cycle reporting, empty pipeline, extra-key tolerance, `422` on invalid input).

> **Python version:** 3.10–3.12 recommended (prebuilt `pydantic-core` wheels). On 3.13+ you
> need the Rust toolchain to build from source, or use a 3.12 interpreter.

## API

### `POST /pipelines/parse`

Analyze a pipeline.

**Request**
```json
{
  "nodes": [{ "id": "input-1" }, { "id": "text-1" }],
  "edges": [{ "source": "input-1", "target": "text-1" }]
}
```
Extra ReactFlow keys (`type`, `position`, `data`, …) are accepted and ignored.

**Response**
```json
{ "num_nodes": 2, "num_edges": 1, "is_dag": true }
```

Invalid bodies return `422` with field-level detail.

### `GET /` · `GET /health`
Liveness and readiness probes.

## Layout

```
app/
  api/routes/pipelines.py   # POST /pipelines/parse
  schemas/pipeline.py       # Pydantic request/response models
  services/graph.py         # is_dag() — Kahn's algorithm, pure & IO-free
  core/config.py            # settings, CORS allowlist
main.py                     # app + CORS middleware + routers
```

## Environment

| Variable | Purpose | Default |
| --- | --- | --- |
| `CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:5173,http://localhost:3000` |
