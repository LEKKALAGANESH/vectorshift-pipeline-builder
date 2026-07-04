import { describe, expect, it } from 'vitest';

import {
  NODE_DEFINITIONS,
  nodeTypes,
  TOOLBAR_GROUPS,
} from './registry';

const ORIGINAL_TYPES = ['customInput', 'customOutput', 'llm', 'text'];
const VALID_HANDLE_TYPES = new Set(['source', 'target']);
const VALID_POSITIONS = new Set(['left', 'right', 'top', 'bottom']);
const VALID_FIELD_TYPES = new Set(['text', 'select', 'textarea', 'number']);

const types = NODE_DEFINITIONS.map((definition) => definition.type);
const byType = Object.fromEntries(
  NODE_DEFINITIONS.map((definition) => [definition.type, definition])
);

describe('node registry composition', () => {
  it('registers unique node types', () => {
    expect(new Set(types).size).toBe(types.length);
  });

  it('includes all four original node types', () => {
    for (const type of ORIGINAL_TYPES) {
      expect(types).toContain(type);
    }
  });

  it('adds at least five new node types beyond the originals (Part 1)', () => {
    const newTypes = types.filter((type) => !ORIGINAL_TYPES.includes(type));
    expect(newTypes.length).toBeGreaterThanOrEqual(5);
  });
});

describe('every node definition is well-formed', () => {
  it.each(NODE_DEFINITIONS.map((d) => [d.type, d]))(
    '%s has required metadata',
    (_type, definition) => {
      for (const key of ['type', 'label', 'group', 'icon', 'accent', 'title']) {
        expect(typeof definition[key]).toBe('string');
        expect(definition[key].length).toBeGreaterThan(0);
      }
    }
  );

  it.each(NODE_DEFINITIONS.map((d) => [d.type, d]))(
    '%s has valid fields',
    (_type, definition) => {
      for (const field of definition.fields ?? []) {
        expect(typeof field.key).toBe('string');
        expect(typeof field.label).toBe('string');
        if (field.type) {
          expect(VALID_FIELD_TYPES.has(field.type)).toBe(true);
        }
      }
    }
  );

  it.each(NODE_DEFINITIONS.map((d) => [d.type, d]))(
    '%s has valid, uniquely-identified handles',
    (_type, definition) => {
      const handles = definition.handles ?? [];
      for (const handle of handles) {
        expect(typeof handle.id).toBe('string');
        expect(VALID_HANDLE_TYPES.has(handle.type)).toBe(true);
        expect(VALID_POSITIONS.has(handle.position)).toBe(true);
      }
      const ids = handles.map((handle) => handle.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  );
});

describe('derived maps stay consistent with the definitions', () => {
  it('exposes a component for every type and no extras', () => {
    expect(Object.keys(nodeTypes).sort()).toEqual([...types].sort());
    for (const component of Object.values(nodeTypes)) {
      expect(typeof component).toBe('function');
    }
  });

  it('lists every type exactly once across toolbar groups', () => {
    const toolbarTypes = Object.values(TOOLBAR_GROUPS)
      .flat()
      .map((item) => item.type);
    expect(toolbarTypes.sort()).toEqual([...types].sort());
  });
});

describe('text node dynamic behavior (Part 3)', () => {
  const text = byType.text;

  it('derives one left target handle per referenced variable', () => {
    const handles = text.deriveHandles({ text: 'Hi {{ first }} and {{ second }}' });
    expect(handles).toHaveLength(2);
    expect(handles.map((h) => h.id)).toEqual(['first', 'second']);
    for (const handle of handles) {
      expect(handle.type).toBe('target');
      expect(handle.position).toBe('left');
    }
  });

  it('derives no handles when there are no variables', () => {
    expect(text.deriveHandles({ text: 'plain text' })).toEqual([]);
  });

  it('grows width with content and clamps to a maximum', () => {
    const minWidth = text.getWidth({ text: '' });
    const wideWidth = text.getWidth({ text: 'x'.repeat(500) });
    expect(wideWidth).toBeGreaterThan(minWidth);
    expect(wideWidth).toBeLessThanOrEqual(440);
    expect(minWidth).toBeGreaterThanOrEqual(220);
  });
});
