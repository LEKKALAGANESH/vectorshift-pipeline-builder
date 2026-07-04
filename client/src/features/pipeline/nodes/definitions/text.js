import { clamp, parseVariables } from '../../../../lib/text';
import { measureTextWidth } from '../../../../lib/measureText';

const MIN_WIDTH = 220;
const MAX_WIDTH = 440;
const CHAR_WIDTH = 8; // fallback estimate when canvas measurement is unavailable
const HORIZONTAL_PADDING = 48;
// Matches the textarea's rendered font (see BaseNode .textarea / tokens).
const TEXT_FONT = '13px "JetBrains Mono", ui-monospace, monospace';

/** Widest rendered line, measured with real font metrics (falls back to an estimate). */
function widestLine(text) {
  return text
    .split('\n')
    .reduce(
      (max, line) =>
        Math.max(max, measureTextWidth(line, TEXT_FONT) ?? line.length * CHAR_WIDTH),
      0
    );
}

/**
 * Text node — free-form text with two dynamic behaviors:
 *  1. The node grows to fit its content (width here; the textarea grows its own
 *     height).
 *  2. Each `{{ variable }}` reference in the text becomes a left-side input
 *     handle, created live as the user types.
 */
export const textNode = {
  type: 'text',
  label: 'Text',
  group: 'Core',
  icon: 'text',
  accent: 'var(--accent-text)',
  title: 'Text',
  fields: [
    {
      key: 'text',
      label: 'Text',
      type: 'textarea',
      defaultValue: '{{input}}',
      placeholder: 'Write text. Reference inputs with {{variable}}.',
    },
  ],
  handles: [
    { id: 'output', type: 'source', position: 'right', label: 'output', dataType: 'text' },
  ],

  deriveHandles: (values) =>
    parseVariables(values.text).map((name) => ({
      id: name,
      type: 'target',
      position: 'left',
      label: name,
    })),

  getWidth: (values) => {
    const width = widestLine(String(values.text ?? ''));
    return clamp(width + HORIZONTAL_PADDING, MIN_WIDTH, MAX_WIDTH);
  },
};
