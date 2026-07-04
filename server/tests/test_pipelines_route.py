"""Contract tests for the /pipelines/parse route."""

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_parse_returns_exact_contract_shape():
    response = client.post(
        "/pipelines/parse",
        json={
            "nodes": [{"id": "a"}, {"id": "b"}],
            "edges": [{"source": "a", "target": "b"}],
        },
    )
    assert response.status_code == 200
    assert response.json() == {"num_nodes": 2, "num_edges": 1, "is_dag": True}


def test_parse_reports_cycles():
    response = client.post(
        "/pipelines/parse",
        json={
            "nodes": [{"id": "a"}, {"id": "b"}],
            "edges": [
                {"source": "a", "target": "b"},
                {"source": "b", "target": "a"},
            ],
        },
    )
    assert response.status_code == 200
    assert response.json()["is_dag"] is False


def test_parse_accepts_empty_pipeline():
    response = client.post("/pipelines/parse", json={"nodes": [], "edges": []})
    assert response.status_code == 200
    assert response.json() == {"num_nodes": 0, "num_edges": 0, "is_dag": True}


def test_parse_ignores_extra_reactflow_keys():
    response = client.post(
        "/pipelines/parse",
        json={
            "nodes": [{"id": "a", "type": "text", "position": {"x": 1, "y": 2}}],
            "edges": [],
        },
    )
    assert response.status_code == 200
    assert response.json()["num_nodes"] == 1


def test_parse_rejects_node_without_id():
    response = client.post(
        "/pipelines/parse",
        json={"nodes": [{"foo": "bar"}], "edges": []},
    )
    assert response.status_code == 422


def test_parse_rejects_oversized_node_payload():
    from app.schemas.pipeline import MAX_NODES

    nodes = [{"id": str(i)} for i in range(MAX_NODES + 1)]
    response = client.post("/pipelines/parse", json={"nodes": nodes, "edges": []})
    assert response.status_code == 422


def test_parse_accepts_payload_at_the_limit():
    from app.schemas.pipeline import MAX_NODES

    nodes = [{"id": str(i)} for i in range(MAX_NODES)]
    response = client.post("/pipelines/parse", json={"nodes": nodes, "edges": []})
    assert response.status_code == 200
    assert response.json()["num_nodes"] == MAX_NODES
