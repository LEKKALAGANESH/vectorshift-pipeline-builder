import { describe, expect, it } from 'vitest';

import { clamp, parseVariables } from './text';

describe('parseVariables', () => {
  it('returns an empty array for empty or nullish input', () => {
    expect(parseVariables('')).toEqual([]);
    expect(parseVariables(undefined)).toEqual([]);
    expect(parseVariables(null)).toEqual([]);
  });

  it('extracts a single variable', () => {
    expect(parseVariables('Hello {{name}}')).toEqual(['name']);
  });

  it('tolerates whitespace inside the braces', () => {
    expect(parseVariables('{{  name  }}')).toEqual(['name']);
  });

  it('extracts multiple variables in order of first appearance', () => {
    expect(parseVariables('{{a}} then {{b}} then {{c}}')).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('deduplicates repeated variables, keeping first-seen order', () => {
    expect(parseVariables('{{x}} {{y}} {{x}}')).toEqual(['x', 'y']);
  });

  it('accepts valid JS identifiers ($ and _ included)', () => {
    expect(parseVariables('{{_private}} {{$ref}} {{camelCase1}}')).toEqual([
      '_private',
      '$ref',
      'camelCase1',
    ]);
  });

  it('ignores names that are not valid identifiers', () => {
    expect(parseVariables('{{1abc}} {{with-dash}} {{has space}}')).toEqual([]);
  });

  it('ignores single braces', () => {
    expect(parseVariables('{name} and { {x} }')).toEqual([]);
  });
});

describe('clamp', () => {
  it('returns the value when within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('clamps below the minimum', () => {
    expect(clamp(-3, 0, 10)).toBe(0);
  });

  it('clamps above the maximum', () => {
    expect(clamp(42, 0, 10)).toBe(10);
  });
});
