import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ResultDialog } from './ResultDialog';

const success = { num_nodes: 3, num_edges: 2, is_dag: true };
const cycle = { num_nodes: 2, num_edges: 2, is_dag: false };

describe('ResultDialog', () => {
  it('renders a valid-DAG result with its metrics', () => {
    render(
      <ResultDialog status="success" result={success} error={null} onRetry={() => {}} onClose={() => {}} />
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Valid pipeline')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toBeInTheDocument();
  });

  it('frames a cyclic result as a detected cycle', () => {
    render(
      <ResultDialog status="success" result={cycle} error={null} onRetry={() => {}} onClose={() => {}} />
    );
    expect(screen.getByText('Cycle detected')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
  });

  it('shows the error message and a retry action on failure', async () => {
    const onRetry = vi.fn();
    render(
      <ResultDialog
        status="error"
        result={null}
        error="Could not reach the server."
        onRetry={onRetry}
        onClose={() => {}}
      />
    );
    expect(screen.getByText('Could not analyze pipeline')).toBeInTheDocument();
    expect(screen.getByText('Could not reach the server.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('closes on the close button, Escape, and backdrop click', async () => {
    const onClose = vi.fn();
    const { container } = render(
      <ResultDialog status="success" result={success} error={null} onRetry={() => {}} onClose={onClose} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await userEvent.keyboard('{Escape}');
    await userEvent.click(container.firstChild); // backdrop
    expect(onClose).toHaveBeenCalled();
  });
});
