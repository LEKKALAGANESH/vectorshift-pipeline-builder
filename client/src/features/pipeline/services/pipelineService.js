/**
 * Pipeline API client. The only module that knows the backend URL/shape — UI and
 * hooks depend on this, never on `fetch` directly.
 */

// In dev, Vite proxies `/api` → the FastAPI server (see vite.config.js). In
// production, set VITE_API_BASE_URL to the deployed backend origin.
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';
const REQUEST_TIMEOUT_MS = 10_000;

/**
 * @typedef {object} ParseResult
 * @property {number} num_nodes
 * @property {number} num_edges
 * @property {boolean} is_dag
 */

/** Reduce a ReactFlow graph to the minimal payload the backend needs. */
function toPayload(nodes, edges) {
  return {
    nodes: nodes.map((node) => ({ id: node.id, type: node.type })),
    edges: edges.map((edge) => ({
      source: edge.source,
      target: edge.target,
    })),
  };
}

function isParseResult(value) {
  return (
    value &&
    typeof value.num_nodes === 'number' &&
    typeof value.num_edges === 'number' &&
    typeof value.is_dag === 'boolean'
  );
}

/**
 * Submit a pipeline for analysis.
 * @returns {Promise<ParseResult>}
 * @throws {Error} on network failure, timeout, or an unexpected response shape.
 */
export async function parsePipeline(nodes, edges) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${API_BASE}/pipelines/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toPayload(nodes, edges)),
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The request timed out. Is the backend running?');
    }
    throw new Error('Could not reach the server. Is the backend running?');
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}.`);
  }

  const data = await response.json();
  if (!isParseResult(data)) {
    throw new Error('Received an unexpected response from the server.');
  }
  return data;
}
