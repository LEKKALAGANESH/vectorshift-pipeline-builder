/**
 * Conditional node — branch execution. One input, two outputs (true/false).
 * Demonstrates multiple source handles distributed on the same edge.
 */
export const conditionalNode = {
  type: 'conditional',
  label: 'Condition',
  group: 'Logic',
  icon: 'conditional',
  accent: 'var(--accent-conditional)',
  title: 'Condition',
  description: 'Route to true or false.',
  fields: [
    {
      key: 'expression',
      label: 'Expression',
      type: 'text',
      placeholder: 'e.g. score > 0.5',
    },
  ],
  handles: [
    { id: 'in', type: 'target', position: 'left', label: 'in' },
    { id: 'true', type: 'source', position: 'right', label: 'true' },
    { id: 'false', type: 'source', position: 'right', label: 'false' },
  ],
};
