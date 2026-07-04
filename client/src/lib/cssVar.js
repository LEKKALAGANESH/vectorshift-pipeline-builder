/**
 * Resolve a `var(--token)` reference to its computed color value. Literal values
 * (hex, rgb, names) pass through unchanged. Needed where `var()` isn't honored —
 * e.g. an SVG `fill` attribute in the ReactFlow minimap.
 *
 * @param {string} value  e.g. "var(--accent-input)" or "#34d399"
 * @param {Element} [element]  Element to resolve against (defaults to :root).
 * @returns {string}
 */
export function resolveCssVar(value, element) {
  if (typeof value !== 'string') return value;
  const match = /^var\((--[\w-]+)\)$/.exec(value.trim());
  if (!match) return value;
  const root = element ?? document.documentElement;
  return getComputedStyle(root).getPropertyValue(match[1]).trim() || value;
}
