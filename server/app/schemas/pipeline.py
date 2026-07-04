"""Request/response contracts for the pipeline API.

Every external input is validated through these Pydantic models before it reaches
business logic. Extra keys sent by ReactFlow (``position``, ``data``, ``style`` …)
are ignored rather than rejected so the frontend can evolve its node shape without
breaking the contract.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field


class Node(BaseModel):
    """A single pipeline node. Only ``id`` is contractually required."""

    model_config = ConfigDict(extra="ignore")

    id: str = Field(..., min_length=1, description="Unique node identifier")


class Edge(BaseModel):
    """A directed connection ``source -> target`` between two nodes."""

    model_config = ConfigDict(extra="ignore")

    source: str = Field(..., min_length=1, description="Source node id")
    target: str = Field(..., min_length=1, description="Target node id")


# Upper bounds guard against oversized payloads (a cheap DoS surface). Generous
# for any real pipeline; requests beyond these limits get a 422.
MAX_NODES = 5_000
MAX_EDGES = 20_000


class PipelineRequest(BaseModel):
    """The graph submitted from the frontend."""

    model_config = ConfigDict(extra="ignore")

    nodes: list[Node] = Field(default_factory=list, max_length=MAX_NODES)
    edges: list[Edge] = Field(default_factory=list, max_length=MAX_EDGES)


class PipelineResponse(BaseModel):
    """Response contract required by the assessment.

    Shape is exactly ``{num_nodes, num_edges, is_dag}``.
    """

    num_nodes: int = Field(..., ge=0)
    num_edges: int = Field(..., ge=0)
    is_dag: bool
