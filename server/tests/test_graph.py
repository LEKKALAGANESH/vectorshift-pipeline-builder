"""Tests for the DAG-detection service.

Covers the correctness of Kahn's algorithm across the shapes a pipeline graph can
take: linear chains, branches, disconnected components, and every way a cycle or a
malformed edge can appear.
"""

import pytest

from app.schemas.pipeline import Edge, Node
from app.services.graph import is_dag


def nodes(*ids):
    return [Node(id=i) for i in ids]


def edges(*pairs):
    return [Edge(source=s, target=t) for s, t in pairs]


# --------------------------------------------------------------------------- #
# Acyclic graphs
# --------------------------------------------------------------------------- #

def test_empty_graph_is_a_dag():
    assert is_dag([], []) is True


def test_single_node_no_edges_is_a_dag():
    assert is_dag(nodes("a"), []) is True


def test_linear_chain_is_a_dag():
    assert is_dag(nodes("a", "b", "c"), edges(("a", "b"), ("b", "c"))) is True


def test_disconnected_nodes_are_a_dag():
    assert is_dag(nodes("a", "b", "c"), []) is True


def test_branching_and_merging_is_a_dag():
    # a -> b, a -> c, b -> d, c -> d  (diamond, no cycle)
    graph_edges = edges(("a", "b"), ("a", "c"), ("b", "d"), ("c", "d"))
    assert is_dag(nodes("a", "b", "c", "d"), graph_edges) is True


def test_multiple_disconnected_components_are_a_dag():
    graph_edges = edges(("a", "b"), ("c", "d"))
    assert is_dag(nodes("a", "b", "c", "d"), graph_edges) is True


# --------------------------------------------------------------------------- #
# Cyclic graphs
# --------------------------------------------------------------------------- #

def test_self_loop_is_not_a_dag():
    assert is_dag(nodes("a"), edges(("a", "a"))) is False


def test_two_node_cycle_is_not_a_dag():
    assert is_dag(nodes("a", "b"), edges(("a", "b"), ("b", "a"))) is False


def test_three_node_cycle_is_not_a_dag():
    graph_edges = edges(("a", "b"), ("b", "c"), ("c", "a"))
    assert is_dag(nodes("a", "b", "c"), graph_edges) is False


def test_cycle_in_one_component_only_is_not_a_dag():
    # Clean chain d->e plus a separate cycle a->b->c->a.
    graph_edges = edges(("d", "e"), ("a", "b"), ("b", "c"), ("c", "a"))
    assert is_dag(nodes("a", "b", "c", "d", "e"), graph_edges) is False


def test_back_edge_creates_a_cycle():
    # Long chain with a back edge from the tail to the head.
    graph_edges = edges(("a", "b"), ("b", "c"), ("c", "d"), ("d", "a"))
    assert is_dag(nodes("a", "b", "c", "d"), graph_edges) is False


# --------------------------------------------------------------------------- #
# Malformed / edge cases
# --------------------------------------------------------------------------- #

def test_dangling_edge_to_unknown_target_is_ignored():
    # Edge points at a node that doesn't exist; it cannot form a cycle.
    assert is_dag(nodes("a", "b"), edges(("a", "b"), ("b", "z"))) is True


def test_dangling_edge_from_unknown_source_is_ignored():
    assert is_dag(nodes("a", "b"), edges(("z", "a"), ("a", "b"))) is True


def test_parallel_duplicate_edges_stay_acyclic():
    # Two identical a->b edges must not be misread as a cycle.
    assert is_dag(nodes("a", "b"), edges(("a", "b"), ("a", "b"))) is True


def test_large_chain_is_a_dag():
    ids = [str(i) for i in range(1000)]
    chain = [(ids[i], ids[i + 1]) for i in range(len(ids) - 1)]
    assert is_dag(nodes(*ids), edges(*chain)) is True


def test_large_chain_with_final_back_edge_is_not_a_dag():
    ids = [str(i) for i in range(1000)]
    chain = [(ids[i], ids[i + 1]) for i in range(len(ids) - 1)]
    chain.append((ids[-1], ids[0]))  # close the loop
    assert is_dag(nodes(*ids), edges(*chain)) is False


@pytest.mark.parametrize(
    "node_ids, edge_pairs, expected",
    [
        (("a",), (), True),
        (("a", "b"), (("a", "b"),), True),
        (("a", "b"), (("a", "b"), ("b", "a")), False),
        (("a", "b", "c"), (("a", "b"), ("b", "c"), ("c", "a")), False),
    ],
)
def test_is_dag_parametrized(node_ids, edge_pairs, expected):
    assert is_dag(nodes(*node_ids), edges(*edge_pairs)) is expected
