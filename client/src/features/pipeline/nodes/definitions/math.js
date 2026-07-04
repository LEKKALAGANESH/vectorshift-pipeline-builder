/** Math node — combine two numeric inputs. Two targets, one source. */
export const mathNode = {
  type: 'math',
  label: 'Math',
  group: 'Logic',
  icon: 'math',
  accent: 'var(--accent-math)',
  title: 'Math',
  description: 'Combine two inputs arithmetically.',
  fields: [
    {
      key: 'operation',
      label: 'Operation',
      type: 'select',
      defaultValue: 'add',
      options: [
        { value: 'add', label: '+  Add' },
        { value: 'subtract', label: '−  Subtract' },
        { value: 'multiply', label: '×  Multiply' },
        { value: 'divide', label: '÷  Divide' },
      ],
    },
  ],
  handles: [
    { id: 'a', type: 'target', position: 'left', label: 'a', dataType: 'number' },
    { id: 'b', type: 'target', position: 'left', label: 'b', dataType: 'number' },
    { id: 'result', type: 'source', position: 'right', label: 'result', dataType: 'number' },
  ],
};
