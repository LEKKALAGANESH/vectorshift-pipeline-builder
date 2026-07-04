import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { ClearButton } from './ClearButton';
import { usePipelineStore } from '../store/pipelineStore';

describe('ClearButton', () => {
  beforeEach(() => {
    usePipelineStore.setState({ nodes: [], edges: [], nodeIds: {} });
  });

  it('is disabled when the canvas is empty', () => {
    render(<ClearButton />);
    expect(screen.getByRole('button', { name: 'Clear canvas' })).toBeDisabled();
  });

  it('requires a second click to confirm, then clears the canvas', async () => {
    usePipelineStore.setState({
      nodes: [{ id: 'a' }],
      edges: [{ id: 'e', source: 'a', target: 'a' }],
    });
    render(<ClearButton />);

    // First click -> confirm state (canvas untouched).
    await userEvent.click(screen.getByRole('button', { name: 'Clear canvas' }));
    expect(screen.getByRole('button', { name: 'Confirm clearing the canvas' })).toBeInTheDocument();
    expect(usePipelineStore.getState().nodes).toHaveLength(1);

    // Second click -> cleared.
    await userEvent.click(screen.getByRole('button', { name: 'Confirm clearing the canvas' }));
    expect(usePipelineStore.getState().nodes).toHaveLength(0);
    expect(usePipelineStore.getState().edges).toHaveLength(0);
  });
});
