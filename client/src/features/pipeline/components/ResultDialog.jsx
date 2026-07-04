import { useId, useRef } from 'react';

import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import styles from './ResultDialog.module.css';

/**
 * Accessible result dialog. Replaces `window.alert` with a focus-managed modal:
 * traps initial focus, closes on Escape or backdrop click, and restores focus to
 * the trigger on close.
 *
 * @param {object} props
 * @param {'success'|'error'} props.status
 * @param {{num_nodes:number,num_edges:number,is_dag:boolean}|null} props.result
 * @param {string|null} props.error
 * @param {() => void} props.onRetry
 * @param {() => void} props.onClose
 * @param {React.RefObject<HTMLElement>} [props.returnFocusRef]  Where to return focus on close.
 */
export function ResultDialog({ status, result, error, onRetry, onClose, returnFocusRef }) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useFocusTrap({
    containerRef: dialogRef,
    onClose,
    initialFocusRef: closeRef,
    returnFocusRef,
  });

  const isError = status === 'error';
  const isDag = result?.is_dag;
  const tone = isError ? 'error' : isDag ? 'success' : 'warning';
  const iconName = isError ? 'alert' : isDag ? 'check' : 'alert';

  const title = isError
    ? 'Could not analyze pipeline'
    : isDag
      ? 'Valid pipeline'
      : 'Cycle detected';

  const summary = isError
    ? error
    : isDag
      ? 'Your pipeline is a valid directed acyclic graph and is ready to run.'
      : 'Your pipeline contains a cycle, so it is not a directed acyclic graph. Remove the looping connection to make it runnable.';

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          className={styles.close}
          onClick={onClose}
          aria-label="Close"
        >
          <Icon name="close" size={16} />
        </button>

        <div className={`${styles.iconBadge} ${styles[tone]}`}>
          <Icon name={iconName} size={22} />
        </div>

        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <p id={descId} className={styles.summary}>
          {summary}
        </p>

        {!isError && result && (
          <dl className={styles.metrics}>
            <div className={styles.metric}>
              <dt className={styles.metricLabel}>Nodes</dt>
              <dd className={styles.metricValue}>{result.num_nodes}</dd>
            </div>
            <div className={styles.metric}>
              <dt className={styles.metricLabel}>Edges</dt>
              <dd className={styles.metricValue}>{result.num_edges}</dd>
            </div>
            <div className={styles.metric}>
              <dt className={styles.metricLabel}>Is DAG</dt>
              <dd className={`${styles.metricValue} ${styles[tone]}`}>
                {result.is_dag ? 'Yes' : 'No'}
              </dd>
            </div>
          </dl>
        )}

        <div className={styles.actions}>
          {isError && (
            <Button variant="ghost" onClick={onRetry}>
              Try again
            </Button>
          )}
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </div>
  );
}
