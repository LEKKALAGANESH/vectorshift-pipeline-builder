/** Input node — a named entry point into the pipeline. */
export const inputNode = {
  type: 'customInput',
  label: 'Input',
  group: 'Core',
  icon: 'input',
  accent: 'var(--accent-input)',
  title: 'Input',
  fields: [
    {
      key: 'inputName',
      label: 'Name',
      type: 'text',
      defaultValue: ({ id }) => id.replace('customInput-', 'input_'),
    },
    {
      key: 'inputType',
      label: 'Type',
      type: 'select',
      defaultValue: 'Text',
      options: ['Text', 'File'],
    },
  ],
  handles: [{ id: 'value', type: 'source', position: 'right', label: 'value' }],
};
