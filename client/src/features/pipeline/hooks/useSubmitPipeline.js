import { useCallback, useState } from 'react';

import { parsePipeline } from '../services/pipelineService';

/**
 * @typedef {'idle'|'loading'|'success'|'error'} SubmitStatus
 */

/**
 * Encapsulates the async lifecycle of submitting a pipeline: loading, success
 * (with result), and error (with a human-readable message). Keeps server state
 * out of the global store and local to the component that triggers the request.
 */
export function useSubmitPipeline() {
  const [status, setStatus] = useState(/** @type {SubmitStatus} */ ('idle'));
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const submit = useCallback(async (nodes, edges) => {
    setStatus('loading');
    setError(null);
    try {
      const data = await parsePipeline(nodes, edges);
      setResult(data);
      setStatus('success');
    } catch (err) {
      setError(err.message ?? 'Something went wrong.');
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setResult(null);
    setError(null);
  }, []);

  return { status, result, error, submit, reset };
}
