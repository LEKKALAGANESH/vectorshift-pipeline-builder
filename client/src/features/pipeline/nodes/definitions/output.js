/** Output node — a named exit point from the pipeline. */
export const outputNode = {
  type: 'customOutput',
  label: 'Output',
  group: 'Core',
  icon: 'output',
  accent: 'var(--accent-output)',
  title: 'Output',
  fields: [
    {
      key: 'outputName',
      label: 'Name',
      type: 'text',
      defaultValue: ({ id }) => id.replace('customOutput-', 'output_'),
    },
    {
      key: 'outputType',
      label: 'Type',
      type: 'select',
      defaultValue: 'Text',
      options: ['Text', 'Image'],
    },
  ],
  handles: [{ id: 'value', type: 'target', position: 'left', label: 'value' }],
};
