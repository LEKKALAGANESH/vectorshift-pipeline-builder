"""Pipeline API routes."""

from __future__ import annotations

from fastapi import APIRouter

from app.schemas.pipeline import PipelineRequest, PipelineResponse
from app.services.graph import is_dag

router = APIRouter(prefix="/pipelines", tags=["pipelines"])


@router.post("/parse", response_model=PipelineResponse)
def parse_pipeline(pipeline: PipelineRequest) -> PipelineResponse:
    """Analyze a submitted pipeline.

    Returns the node count, edge count, and whether the graph is a DAG.
    Input is validated by ``PipelineRequest``; malformed bodies yield a 422
    with field-level detail automatically.
    """
    return PipelineResponse(
        num_nodes=len(pipeline.nodes),
        num_edges=len(pipeline.edges),
        is_dag=is_dag(pipeline.nodes, pipeline.edges),
    )
