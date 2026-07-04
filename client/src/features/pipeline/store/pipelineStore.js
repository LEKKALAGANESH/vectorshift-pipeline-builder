import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  MarkerType,
} from 'reactflow';

import { computeNodeIds } from '../../../lib/pipelineIo';

/** Visual defaults applied to every new edge. */
const EDGE_OPTIONS = {
  type: 'smoothstep',
  animated: true,
  markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
};

/** Identity of a connection by its four endpoints, for duplicate detection. */
const connectionKey = ({ source, sourceHandle, target, targetHandle }) =>
  `${source}:${sourceHandle}->${target}:${targetHandle}`;

/**
 * Central pipeline store (client state only — server results live with the
 * component that requests them). Actions are small and single-purpose so
 * components can subscribe to exactly what they need.
 *
 * The graph (nodes/edges/nodeIds) is persisted to localStorage so a refresh
 * restores the canvas; functions and transient state are not persisted.
 */
export const usePipelineStore = create(
  persist(
    (set, get) => ({
      nodes: [],
      edges: [],
      nodeIds: {},

      /** Generate a stable, human-readable id like `text-1`, unique per type. */
      getNodeId: (type) => {
        const nodeIds = { ...get().nodeIds };
        nodeIds[type] = (nodeIds[type] ?? 0) + 1;
        set({ nodeIds });
        return `${type}-${nodeIds[type]}`;
      },

      addNode: (node) => set({ nodes: [...get().nodes, node] }),

      onNodesChange: (changes) =>
        set({ nodes: applyNodeChanges(changes, get().nodes) }),

      onEdgesChange: (changes) =>
        set({ edges: applyEdgeChanges(changes, get().edges) }),

      onConnect: (connection) => {
        // Source of truth guards: no self-loops, no duplicate edges. (The canvas
        // also enforces type compatibility via isValidConnection before this fires.)
        if (connection.source === connection.target) return;
        const key = connectionKey(connection);
        if (get().edges.some((edge) => connectionKey(edge) === key)) return;
        set({ edges: addEdge({ ...connection, ...EDGE_OPTIONS }, get().edges) });
      },

      /** Remove a node and any edges connected to it. */
      removeNode: (nodeId) =>
        set({
          nodes: get().nodes.filter((node) => node.id !== nodeId),
          edges: get().edges.filter(
            (edge) => edge.source !== nodeId && edge.target !== nodeId
          ),
        }),

      /** Immutable field update — replaces the target node, never mutates in place. */
      updateNodeField: (nodeId, fieldName, fieldValue) =>
        set({
          nodes: get().nodes.map((node) =>
            node.id === nodeId
              ? { ...node, data: { ...node.data, [fieldName]: fieldValue } }
              : node
          ),
        }),

      /**
       * Replace the canvas with an imported graph, rebuilding id counters so newly
       * added nodes never collide with imported ids.
       */
      importPipeline: ({ nodes, edges }) =>
        set({ nodes, edges, nodeIds: computeNodeIds(nodes) }),

      clear: () => set({ nodes: [], edges: [], nodeIds: {} }),
    }),
    {
      name: 'pipeline-storage',
      version: 1,
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
        nodeIds: state.nodeIds,
      }),
    }
  )
);
