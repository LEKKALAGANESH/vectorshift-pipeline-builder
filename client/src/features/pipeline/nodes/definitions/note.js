/**
 * Note node — a documentation sticky with no connections. Demonstrates that the
 * abstraction handles a node with zero handles just as cleanly as a connected one.
 */
export const noteNode = {
  type: 'note',
  label: 'Note',
  group: 'Core',
  icon: 'note',
  accent: 'var(--accent-note)',
  title: 'Note',
  fields: [
    {
      key: 'text',
      label: 'Note',
      type: 'textarea',
      placeholder: 'Add context for your teammates…',
    },
  ],
  handles: [],
};
