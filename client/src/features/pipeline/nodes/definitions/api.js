/** API node — call an external endpoint. Trigger + body in, response out. */
export const apiNode = {
  type: 'api',
  label: 'API Request',
  group: 'Integrations',
  icon: 'api',
  accent: 'var(--accent-api)',
  title: 'API Request',
  description: 'Call an external HTTP endpoint.',
  fields: [
    {
      key: 'method',
      label: 'Method',
      type: 'select',
      defaultValue: 'GET',
      options: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    },
    {
      key: 'url',
      label: 'URL',
      type: 'text',
      placeholder: 'https://api.example.com/v1',
    },
  ],
  handles: [
    { id: 'trigger', type: 'target', position: 'left', label: 'trigger' },
    { id: 'body', type: 'target', position: 'left', label: 'body' },
    { id: 'response', type: 'source', position: 'right', label: 'response' },
  ],
};
