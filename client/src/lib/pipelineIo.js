/**
 * Pipeline import/export — pure, serializable, unit-testable. No DOM or store
 * access here; the UI layer handles file download/read.
 */

export const PIPELINE_FORMAT_VERSION = 1;

/** Shape a graph into a portable, versioned document. */
export function serializePipeline(nodes, edges) {
  return {
    version: PIPELINE_FORMAT_VERSION,
    nodes,
    edges,
  };
}

function isValidNode(node) {
  return node && typeof node.id === 'string' && typeof node.type === 'string';
}

function isValidEdge(edge) {
  return edge && typeof edge.source === 'string' && typeof edge.target === 'string';
}

/**
 * Validate and normalize an imported document into `{ nodes, edges }`.
 * Throws a human-readable Error on anything malformed.
 *
 * @param {unknown} data  Parsed JSON (object).
 * @returns {{nodes: object[], edges: object[]}}
 */
export function deserializePipeline(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid file: expected a pipeline JSON object.');
  }
  const { nodes, edges } = data;
  if (!Array.isArray(nodes) || !Array.isArray(edges)) {
    throw new Error('Invalid pipeline: "nodes" and "edges" must be arrays.');
  }
  if (!nodes.every(isValidNode)) {
    throw new Error('Invalid pipeline: every node needs a string id and type.');
  }
  if (!edges.every(isValidEdge)) {
    throw new Error('Invalid pipeline: every edge needs a string source and target.');
  }
  return { nodes, edges };
}

/**
 * Rebuild the per-type id counters from a set of nodes so the next generated id
 * never collides with an imported one. Ids follow the `type-<n>` convention.
 *
 * @param {object[]} nodes
 * @returns {Record<string, number>}
 */
export function computeNodeIds(nodes) {
  const counters = {};
  for (const node of nodes) {
    const match = /-(\d+)$/.exec(node.id);
    const suffix = match ? parseInt(match[1], 10) : 0;
    counters[node.type] = Math.max(counters[node.type] ?? 0, suffix);
  }
  return counters;
}
