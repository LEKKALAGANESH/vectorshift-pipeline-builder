import { describe, expect, it } from 'vitest';

import { resolveCssVar } from './cssVar';

describe('resolveCssVar', () => {
  it('passes literal colors through unchanged', () => {
    expect(resolveCssVar('#34d399')).toBe('#34d399');
    expect(resolveCssVar('rgb(1, 2, 3)')).toBe('rgb(1, 2, 3)');
  });

  it('returns non-string input unchanged', () => {
    expect(resolveCssVar(undefined)).toBeUndefined();
    expect(resolveCssVar(null)).toBeNull();
  });

  it('resolves a defined custom property against an element', () => {
    const el = document.createElement('div');
    el.style.setProperty('--accent-test', '#123456');
    document.body.appendChild(el);
    expect(resolveCssVar('var(--accent-test)', el)).toBe('#123456');
    el.remove();
  });

  it('falls back to the original token when the property is undefined', () => {
    // An unset custom property computes to '' -> we keep the original string.
    expect(resolveCssVar('var(--does-not-exist)')).toBe('var(--does-not-exist)');
  });
});
