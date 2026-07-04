import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useSubmitPipeline } from './useSubmitPipeline';
import { parsePipeline } from '../services/pipelineService';

vi.mock('../services/pipelineService', () => ({
  parsePipeline: vi.fn(),
}));

describe('useSubmitPipeline', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts idle', () => {
    const { result } = renderHook(() => useSubmitPipeline());
    expect(result.current.status).toBe('idle');
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('transitions loading -> success and stores the result', async () => {
    const payload = { num_nodes: 2, num_edges: 1, is_dag: true };
    let resolve;
    parsePipeline.mockReturnValue(new Promise((r) => { resolve = r; }));

    const { result } = renderHook(() => useSubmitPipeline());

    act(() => {
      result.current.submit([], []);
    });
    expect(result.current.status).toBe('loading');

    await act(async () => {
      resolve(payload);
    });

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.result).toEqual(payload);
    expect(result.current.error).toBeNull();
  });

  it('transitions loading -> error with a message', async () => {
    parsePipeline.mockRejectedValue(new Error('Could not reach the server.'));

    const { result } = renderHook(() => useSubmitPipeline());

    await act(async () => {
      await result.current.submit([], []);
    });

    expect(result.current.status).toBe('error');
    expect(result.current.error).toBe('Could not reach the server.');
    expect(result.current.result).toBeNull();
  });

  it('reset returns to idle', async () => {
    parsePipeline.mockResolvedValue({ num_nodes: 0, num_edges: 0, is_dag: true });
    const { result } = renderHook(() => useSubmitPipeline());

    await act(async () => {
      await result.current.submit([], []);
    });
    expect(result.current.status).toBe('success');

    act(() => {
      result.current.reset();
    });
    expect(result.current.status).toBe('idle');
    expect(result.current.result).toBeNull();
  });
});
