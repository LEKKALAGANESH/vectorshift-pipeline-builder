import { describe, expect, it } from 'vitest';

import { measureTextWidth } from './measureText';

describe('measureTextWidth', () => {
  it('returns a number or null without throwing', () => {
    // jsdom has no 2D canvas context, so this returns null here; in a real
    // browser it returns a positive width. Either way it must not throw.
    const result = measureTextWidth('hello', '13px monospace');
    expect(result === null || typeof result === 'number').toBe(true);
  });

  it('is safe to call repeatedly (context is cached)', () => {
    expect(() => {
      measureTextWidth('a', '13px monospace');
      measureTextWidth('bb', '13px monospace');
    }).not.toThrow();
  });
});
