import { describe, expect, it } from 'vitest';

import {
  computeNodeIds,
  deserializePipeline,
  PIPELINE_FORMAT_VERSION,
  serializePipeline,
} from './pipelineIo';

const nodes = [
  { id: 'text-1', type: 'text', data: {} },
  { id: 'llm-2', type: 'llm', data: {} },
];
const edges = [{ id: 'e1', source: 'text-1', target: 'llm-2' }];

describe('serializePipeline', () => {
  it('produces a versioned document', () => {
    expect(serializePipeline(nodes, edges)).toEqual({
      version: PIPELINE_FORMAT_VERSION,
      nodes,
      edges,
    });
  });
});

describe('deserializePipeline', () => {
  it('round-trips a serialized document', () => {
    const doc = serializePipeline(nodes, edges);
    expect(deserializePipeline(doc)).toEqual({ nodes, edges });
  });

  it('accepts a minimal valid document', () => {
    expect(deserializePipeline({ nodes: [], edges: [] })).toEqual({
      nodes: [],
      edges: [],
    });
  });

  it.each([
    ['null', null],
    ['a string', 'not an object'],
    ['missing arrays', { foo: 'bar' }],
    ['nodes not an array', { nodes: {}, edges: [] }],
  ])('rejects %s', (_label, input) => {
    expect(() => deserializePipeline(input)).toThrow();
  });

  it('rejects a node without an id', () => {
    expect(() =>
      deserializePipeline({ nodes: [{ type: 'text' }], edges: [] })
    ).toThrow(/node/i);
  });

  it('rejects an edge without source/target', () => {
    expect(() =>
      deserializePipeline({ nodes: [], edges: [{ source: 'a' }] })
    ).toThrow(/edge/i);
  });
});

describe('computeNodeIds', () => {
  it('returns the max suffix seen per type', () => {
    expect(
      computeNodeIds([
        { id: 'text-1', type: 'text' },
        { id: 'text-3', type: 'text' },
        { id: 'llm-2', type: 'llm' },
      ])
    ).toEqual({ text: 3, llm: 2 });
  });

  it('is empty for no nodes', () => {
    expect(computeNodeIds([])).toEqual({});
  });

  it('treats unparseable ids as 0', () => {
    expect(computeNodeIds([{ id: 'weird', type: 'note' }])).toEqual({ note: 0 });
  });
});
