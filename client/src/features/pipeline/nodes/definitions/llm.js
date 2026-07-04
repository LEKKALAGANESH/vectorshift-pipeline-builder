/** LLM node — system + prompt in, response out. */
export const llmNode = {
  type: 'llm',
  label: 'LLM',
  group: 'AI',
  icon: 'llm',
  accent: 'var(--accent-llm)',
  title: 'LLM',
  description: 'Runs a prompt through a language model.',
  fields: [
    {
      key: 'model',
      label: 'Model',
      type: 'select',
      defaultValue: 'gpt-4o',
      options: ['gpt-4o', 'gpt-4o-mini', 'claude-3-5-sonnet', 'llama-3.1-70b'],
    },
  ],
  handles: [
    { id: 'system', type: 'target', position: 'left', label: 'system', dataType: 'text' },
    { id: 'prompt', type: 'target', position: 'left', label: 'prompt', dataType: 'text' },
    { id: 'response', type: 'source', position: 'right', label: 'response', dataType: 'text' },
  ],
};
