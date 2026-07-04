/** Filter node — keep items matching a condition. Single in, single out. */
export const filterNode = {
  type: 'filter',
  label: 'Filter',
  group: 'Logic',
  icon: 'filter',
  accent: 'var(--accent-filter)',
  title: 'Filter',
  description: 'Keep items that match a condition.',
  fields: [
    { key: 'field', label: 'Field', type: 'text', placeholder: 'e.g. status' },
    {
      key: 'operator',
      label: 'Operator',
      type: 'select',
      defaultValue: 'eq',
      options: [
        { value: 'eq', label: 'equals' },
        { value: 'neq', label: 'not equals' },
        { value: 'gt', label: 'greater than' },
        { value: 'lt', label: 'less than' },
        { value: 'contains', label: 'contains' },
      ],
    },
    { key: 'value', label: 'Value', type: 'text', placeholder: 'e.g. active' },
  ],
  handles: [
    { id: 'in', type: 'target', position: 'left', label: 'in' },
    { id: 'out', type: 'source', position: 'right', label: 'out' },
  ],
};
