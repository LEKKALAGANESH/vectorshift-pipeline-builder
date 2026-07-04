import { useRef, useState } from 'react';

import { usePipelineStore } from '../store/pipelineStore';
import {
  deserializePipeline,
  serializePipeline,
} from '../../../lib/pipelineIo';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';
import { ClearButton } from './ClearButton';
import styles from './PipelineActions.module.css';

/** Document-level actions: import from / export to a JSON file, and clear. */
export function PipelineActions() {
  const nodes = usePipelineStore((state) => state.nodes);
  const edges = usePipelineStore((state) => state.edges);
  const importPipeline = usePipelineStore((state) => state.importPipeline);

  const fileInputRef = useRef(null);
  const [error, setError] = useState(null);
  const isEmpty = nodes.length === 0;

  const handleExport = () => {
    const doc = serializePipeline(nodes, edges);
    const blob = new Blob([JSON.stringify(doc, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pipeline.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // let the same file be re-selected later
    if (!file) return;
    try {
      const data = deserializePipeline(JSON.parse(await file.text()));
      importPipeline(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof SyntaxError ? 'That file is not valid JSON.' : err.message
      );
    }
  };

  return (
    <section className={styles.actions} aria-label="Pipeline actions">
      <h2 className={styles.title}>Pipeline</h2>

      <Button variant="ghost" onClick={() => fileInputRef.current?.click()}>
        <Icon name="upload" size={15} />
        Import
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className={styles.hiddenInput}
        onChange={handleFile}
      />

      <Button variant="ghost" onClick={handleExport} disabled={isEmpty}>
        <Icon name="download" size={15} />
        Export
      </Button>

      <ClearButton />

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
