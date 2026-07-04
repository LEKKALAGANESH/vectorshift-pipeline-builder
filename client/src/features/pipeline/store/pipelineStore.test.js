import { beforeEach, describe, expect, it } from 'vitest';

import { usePipelineStore } from './pipelineStore';

const connection = (overrides = {}) => ({
  source: 'a',
  sourceHandle: 'out',
  target: 'b',
  targetHandle: 'in',
  ...overrides,
});

describe('pipelineStore', () => {
  beforeEach(() => {
    localStorage.clear();
    usePipelineStore.setState({ nodes: [], edges: [], nodeIds: {} });
  });

  describe('getNodeId', () => {
    it('produces stable, unique ids per type', () => {
      const { getNodeId } = usePipelineStore.getState();
      expect(getNodeId('text')).toBe('text-1');
      expect(getNodeId('text')).toBe('text-2');
      expect(getNodeId('llm')).toBe('llm-1');
    });
  });

  describe('onConnect', () => {
    it('adds a valid edge', () => {
      usePipelineStore.getState().onConnect(connection());
      expect(usePipelineStore.getState().edges).toHaveLength(1);
    });

    it('rejects self-loops', () => {
      usePipelineStore.getState().onConnect(connection({ target: 'a', targetHandle: 'in' }));
      expect(usePipelineStore.getState().edges).toHaveLength(0);
    });

    it('deduplicates identical connections', () => {
      const { onConnect } = usePipelineStore.getState();
      onConnect(connection());
      onConnect(connection());
      expect(usePipelineStore.getState().edges).toHaveLength(1);
    });

    it('allows distinct edges between the same pair of nodes', () => {
      const { onConnect } = usePipelineStore.getState();
      onConnect(connection({ targetHandle: 'in1' }));
      onConnect(connection({ targetHandle: 'in2' }));
      expect(usePipelineStore.getState().edges).toHaveLength(2);
    });
  });

  describe('removeNode', () => {
    it('removes the node and every edge connected to it', () => {
      usePipelineStore.setState({
        nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
        edges: [
          { id: 'e1', source: 'a', target: 'b' },
          { id: 'e2', source: 'b', target: 'c' },
          { id: 'e3', source: 'a', target: 'c' },
        ],
      });

      usePipelineStore.getState().removeNode('b');

      const { nodes, edges } = usePipelineStore.getState();
      expect(nodes.map((n) => n.id)).toEqual(['a', 'c']);
      // e1 and e2 touch b; only e3 (a->c) survives.
      expect(edges.map((e) => e.id)).toEqual(['e3']);
    });
  });

  describe('updateNodeField', () => {
    it('updates a node immutably', () => {
      const original = { id: 'n1', type: 'text', data: { text: 'a' } };
      usePipelineStore.setState({ nodes: [original] });
      usePipelineStore.getState().updateNodeField('n1', 'text', 'b');
      const updated = usePipelineStore.getState().nodes[0];
      expect(updated.data.text).toBe('b');
      expect(updated).not.toBe(original);
    });
  });

  describe('importPipeline', () => {
    it('replaces the graph and rebuilds id counters so new ids do not collide', () => {
      usePipelineStore.getState().importPipeline({
        nodes: [
          { id: 'text-1', type: 'text', data: {} },
          { id: 'text-3', type: 'text', data: {} },
          { id: 'llm-2', type: 'llm', data: {} },
        ],
        edges: [{ id: 'e', source: 'text-1', target: 'llm-2' }],
      });

      const state = usePipelineStore.getState();
      expect(state.nodes).toHaveLength(3);
      expect(state.edges).toHaveLength(1);
      // Next generated ids continue past the max imported suffix per type.
      expect(state.getNodeId('text')).toBe('text-4');
      expect(state.getNodeId('llm')).toBe('llm-3');
    });
  });

  describe('persistence', () => {
    it('writes the graph to localStorage', () => {
      usePipelineStore
        .getState()
        .addNode({ id: 'text-1', type: 'text', data: {} });

      const raw = localStorage.getItem('pipeline-storage');
      expect(raw).toBeTruthy();
      const persisted = JSON.parse(raw).state;
      expect(persisted.nodes).toHaveLength(1);
      expect(persisted.nodes[0].id).toBe('text-1');
    });
  });
});
