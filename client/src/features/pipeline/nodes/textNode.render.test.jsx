import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactFlowProvider } from 'reactflow';
import { beforeEach, describe, expect, it } from 'vitest';

import { nodeTypes } from './registry';
import { usePipelineStore } from '../store/pipelineStore';

const TextNode = nodeTypes.text;

const renderTextNode = (data) =>
  render(
    <ReactFlowProvider>
      <TextNode id="text-1" data={data} selected={false} />
    </ReactFlowProvider>
  );

describe('Text node rendering (dynamic handles, Part 3)', () => {
  beforeEach(() => {
    usePipelineStore.setState({
      nodes: [{ id: 'text-1', type: 'text', data: { text: '' } }],
      edges: [],
    });
  });

  it('renders a labelled input handle for each {{variable}}', () => {
    renderTextNode({ text: 'Hi {{alpha}} and {{beta}}' });
    expect(screen.getByText('alpha')).toBeInTheDocument();
    expect(screen.getByText('beta')).toBeInTheDocument();
    // The static output handle is always present.
    expect(screen.getByText('output')).toBeInTheDocument();
  });

  it('renders no variable handles when there are none', () => {
    renderTextNode({ text: 'plain text, no variables' });
    expect(screen.queryByText('alpha')).not.toBeInTheDocument();
    expect(screen.getByText('output')).toBeInTheDocument();
  });

  it('writes edits back to the store', async () => {
    renderTextNode({ text: '' });
    const textarea = screen.getByRole('textbox');
    await userEvent.type(textarea, 'x');
    expect(usePipelineStore.getState().nodes[0].data.text).toBe('x');
  });
});
