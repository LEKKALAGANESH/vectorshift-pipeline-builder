import { useLayoutEffect, useRef } from 'react';

/**
 * A textarea that grows vertically to fit its content (no inner scrollbar).
 * Height is recomputed on every value change by resetting to `auto` and reading
 * `scrollHeight`. Width is left to the parent so the node can own horizontal
 * sizing.
 */
export function AutoResizeTextarea({ value, minRows = 2, maxRows = 12, style, ...props }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 18;
    const maxHeight = lineHeight * maxRows;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, [value, maxRows]);

  return (
    <textarea
      ref={ref}
      value={value}
      rows={minRows}
      style={{ resize: 'none', ...style }}
      {...props}
    />
  );
}
