/**
 * Text utilities — pure, framework-free, unit-testable.
 */

/** Matches `{{ variableName }}` where the name is a valid JS identifier. */
const VARIABLE_PATTERN = /\{\{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\}\}/g;

/**
 * Extract unique, valid variable names referenced as `{{ name }}` in `text`.
 * Order of first appearance is preserved so handle order is stable as the user
 * types.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function parseVariables(text) {
  if (!text) return [];
  const seen = new Set();
  const result = [];
  for (const match of text.matchAll(VARIABLE_PATTERN)) {
    const name = match[1];
    if (!seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  return result;
}

/** Clamp `value` into the inclusive range [min, max]. */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
