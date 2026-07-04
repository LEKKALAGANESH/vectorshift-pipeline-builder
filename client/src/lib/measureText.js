/**
 * Measure rendered text width using a cached canvas 2D context. Returns `null`
 * when no 2D context is available (e.g. jsdom in tests), so callers can fall back
 * to an estimate.
 */

let context; // undefined = not yet probed; null = unavailable

function getContext() {
  if (context !== undefined) return context;
  try {
    context = document.createElement('canvas').getContext('2d');
  } catch {
    context = null;
  }
  return context;
}

/**
 * @param {string} text
 * @param {string} font  A CSS `font` shorthand, e.g. '13px "JetBrains Mono", monospace'.
 * @returns {number|null} Width in CSS pixels, or null if measurement is unavailable.
 */
export function measureTextWidth(text, font) {
  const ctx = getContext();
  if (!ctx) return null;
  ctx.font = font;
  return ctx.measureText(text).width;
}
