import { describe, expect, it } from 'vitest';

import { DEFINITIONS_BY_TYPE } from './registry';
import { getHandle, isCompatible, isConnectionValid, resolveHandles } from './handles';

const node = (id, type, data = {}) => ({ id, type, data });

describe('isCompatible', () => {
  it('matches identical data types', () => {
    expect(isCompatible('text', 'text')).toBe(true);
    expect(isCompatible('number', 'number')).toBe(true);
  });

  it('rejects mismatched concrete data types', () => {
    expect(isCompatible('text', 'number')).toBe(false);
  });

  it('treats "any" (or missing) as compatible with everything', () => {
    expect(isCompatible('any', 'number')).toBe(true);
    expect(isCompatible('text', 'any')).toBe(true);
    expect(isCompatible(undefined, 'number')).toBe(true);
    expect(isCompatible('text', undefined)).toBe(true);
  });
});

describe('getHandle (includes dynamic handles)', () => {
  it('finds a static handle by id', () => {
    const llm = node('llm-1', 'llm');
    const handle = getHandle(llm, 'response', DEFINITIONS_BY_TYPE.llm);
    expect(handle).toMatchObject({ id: 'response', type: 'source', dataType: 'text' });
  });

  it('finds a variable handle derived from the text field', () => {
    const text = node('text-1', 'text', { text: 'Hi {{name}}' });
    const handle = getHandle(text, 'name', DEFINITIONS_BY_TYPE.text);
    expect(handle).toMatchObject({ id: 'name', type: 'target', position: 'left' });
  });

  it('returns null for an unknown handle', () => {
    const llm = node('llm-1', 'llm');
    expect(getHandle(llm, 'nope', DEFINITIONS_BY_TYPE.llm)).toBeNull();
  });
});

describe('resolveHandles', () => {
  it('merges static and derived handles', () => {
    const values = { text: '{{a}} {{b}}' };
    const handles = resolveHandles(DEFINITIONS_BY_TYPE.text, values);
    expect(handles.map((h) => h.id)).toEqual(['output', 'a', 'b']);
  });
});

describe('isConnectionValid', () => {
  const nodes = [
    node('input-1', 'customInput'),
    node('llm-1', 'llm'),
    node('math-1', 'math'),
    node('output-1', 'customOutput'),
  ];
  const check = (c) => isConnectionValid(c, nodes, DEFINITIONS_BY_TYPE);

  it('accepts a compatible source -> target connection', () => {
    // input.value is "any" -> llm.prompt is "text": any is compatible.
    expect(
      check({ source: 'input-1', sourceHandle: 'value', target: 'llm-1', targetHandle: 'prompt' })
    ).toBe(true);
  });

  it('rejects incompatible data types', () => {
    // llm.response is "text" -> math.a is "number".
    expect(
      check({ source: 'llm-1', sourceHandle: 'response', target: 'math-1', targetHandle: 'a' })
    ).toBe(false);
  });

  it('rejects self-connections', () => {
    expect(
      check({ source: 'llm-1', sourceHandle: 'response', target: 'llm-1', targetHandle: 'prompt' })
    ).toBe(false);
  });

  it('rejects target -> source direction', () => {
    // Both endpoints are targets: llm.prompt and output.value.
    expect(
      check({ source: 'llm-1', sourceHandle: 'prompt', target: 'output-1', targetHandle: 'value' })
    ).toBe(false);
  });

  it('rejects connections referencing unknown nodes or handles', () => {
    expect(
      check({ source: 'ghost', sourceHandle: 'value', target: 'llm-1', targetHandle: 'prompt' })
    ).toBe(false);
    expect(
      check({ source: 'input-1', sourceHandle: 'value', target: 'llm-1', targetHandle: 'ghost' })
    ).toBe(false);
  });
});
