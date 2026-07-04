import { useReactFlow } from 'reactflow';

import { TOOLBAR_GROUPS } from '../nodes/registry';
import { usePipelineStore } from '../store/pipelineStore';
import { useAddNode } from '../hooks/useAddNode';
import { DraggableNode } from './DraggableNode';
import { PipelineActions } from './PipelineActions';
import styles from './PipelineToolbar.module.css';

const CASCADE_STEP = 28;
const CASCADE_WRAP = 8;

/**
 * The node palette. Renders every registered node type, grouped by category —
 * entirely derived from the registry, so a new node appears here automatically.
 */
export function PipelineToolbar() {
  const addNode = useAddNode();
  const nodeCount = usePipelineStore((state) => state.nodes.length);
  const { screenToFlowPosition } = useReactFlow();

  // Keyboard/click activation drops the node near the viewport center, cascading
  // each addition so consecutive nodes don't stack on the exact same spot.
  const handleActivate = (type) => {
    const offset = (nodeCount % CASCADE_WRAP) * CASCADE_STEP;
    const position = screenToFlowPosition({
      x: window.innerWidth / 2 + offset,
      y: window.innerHeight / 2 - 120 + offset,
    });
    addNode(type, position);
  };

  return (
    <aside className={styles.toolbar} aria-label="Node palette">
      {Object.entries(TOOLBAR_GROUPS).map(([group, items]) => (
        <section key={group} className={styles.group}>
          <h2 className={styles.groupTitle}>{group}</h2>
          <div className={styles.items}>
            {items.map((item) => (
              <DraggableNode
                key={item.type}
                {...item}
                onActivate={handleActivate}
              />
            ))}
          </div>
        </section>
      ))}
      <PipelineActions />
    </aside>
  );
}
