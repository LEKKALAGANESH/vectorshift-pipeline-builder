import { useRef } from 'react';

import { usePipelineStore } from '../store/pipelineStore';
import { useSubmitPipeline } from '../hooks/useSubmitPipeline';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';
import { ResultDialog } from './ResultDialog';
import styles from './SubmitBar.module.css';

function Stat({ label, value }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}

/**
 * Live node/edge counts plus the submit action. Owns the submit lifecycle and
 * surfaces the result in an accessible dialog.
 */
export function SubmitBar() {
  const nodes = usePipelineStore((state) => state.nodes);
  const edges = usePipelineStore((state) => state.edges);
  const { status, result, error, submit, reset } = useSubmitPipeline();

  const loading = status === 'loading';
  const runSubmit = () => submit(nodes, edges);
  const submitRef = useRef(null);

  return (
    <div className={styles.bar}>
      <div className={styles.stats}>
        <Stat label="Nodes" value={nodes.length} />
        <span className={styles.divider} aria-hidden="true" />
        <Stat label="Edges" value={edges.length} />
      </div>

      <Button ref={submitRef} onClick={runSubmit} loading={loading}>
        {loading ? (
          <>
            <Icon name="spinner" size={16} className={styles.spinner} />
            Analyzing…
          </>
        ) : (
          <>
            <Icon name="play" size={15} />
            Submit Pipeline
          </>
        )}
      </Button>

      {(status === 'success' || status === 'error') && (
        <ResultDialog
          status={status}
          result={result}
          error={error}
          onRetry={runSubmit}
          onClose={reset}
          returnFocusRef={submitRef}
        />
      )}
    </div>
  );
}
