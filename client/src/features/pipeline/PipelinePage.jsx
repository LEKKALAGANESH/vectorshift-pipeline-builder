import { ReactFlowProvider } from 'reactflow';

import { Icon } from '../../components/ui/Icon';
import { PipelineToolbar } from './components/PipelineToolbar';
import { PipelineCanvas } from './components/PipelineCanvas';
import { SubmitBar } from './components/SubmitBar';
import styles from './PipelinePage.module.css';

/**
 * Top-level pipeline screen. Wraps everything in a single `ReactFlowProvider` so
 * the toolbar (keyboard-add) and node components share one ReactFlow instance.
 */
export function PipelinePage() {
  return (
    <ReactFlowProvider>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <span className={styles.logo}>
              <Icon name="llm" size={18} />
            </span>
            <div className={styles.brandText}>
              <h1 className={styles.appName}>Pipeline Builder</h1>
              <p className={styles.tagline}>Compose, connect, and validate.</p>
            </div>
          </div>
          <SubmitBar />
        </header>

        <main className={styles.main}>
          <PipelineToolbar />
          <PipelineCanvas />
        </main>
      </div>
    </ReactFlowProvider>
  );
}
