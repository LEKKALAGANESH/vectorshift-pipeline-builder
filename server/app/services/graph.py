"""Graph algorithms for pipeline analysis.

Pure functions with no framework/IO coupling so they are trivially unit-testable
and reusable outside the HTTP layer.
"""

from __future__ import annotations

from collections import deque
from typing import Iterable

from app.schemas.pipeline import Edge, Node


def is_dag(nodes: Iterable[Node], edges: Iterable[Edge]) -> bool:
    """Return ``True`` if the graph is a Directed Acyclic Graph.

    Uses Kahn's algorithm (BFS topological sort): a graph is acyclic iff every
    node can be removed in topological order. Runs in O(V + E).

    Edges that reference unknown nodes are ignored — a dangling edge cannot form
    a cycle and should not crash analysis. Self-loops (``source == target``)
    correctly make the graph cyclic.
    """
    node_ids = {node.id for node in nodes}
    adjacency: dict[str, list[str]] = {node_id: [] for node_id in node_ids}
    in_degree: dict[str, int] = {node_id: 0 for node_id in node_ids}

    for edge in edges:
        if edge.source in node_ids and edge.target in node_ids:
            adjacency[edge.source].append(edge.target)
            in_degree[edge.target] += 1

    queue: deque[str] = deque(
        node_id for node_id, degree in in_degree.items() if degree == 0
    )
    visited = 0

    while queue:
        current = queue.popleft()
        visited += 1
        for neighbor in adjacency[current]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    # If every node was visited, no cycle exists.
    return visited == len(node_ids)
