import { useCallback, useMemo } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useReactFlow,
} from 'reactflow';

import { usePipelineStore } from '../store/pipelineStore';
import { useAddNode } from '../hooks/useAddNode';
import { DEFINITIONS_BY_TYPE, nodeTypes } from '../nodes/registry';
import { isConnectionValid } from '../nodes/handles';
import { resolveCssVar } from '../../../lib/cssVar';
import { Icon } from '../../../components/ui/Icon';
import styles from './PipelineCanvas.module.css';

import 'reactflow/dist/style.css';

const GRID = 18;
const proOptions = { hideAttribution: true };

/** The ReactFlow editing surface: nodes, edges, drop target, and empty state. */
export function PipelineCanvas() {
  const nodes = usePipelineStore((state) => state.nodes);
  const edges = usePipelineStore((state) => state.edges);
  const onNodesChange = usePipelineStore((state) => state.onNodesChange);
  const onEdgesChange = usePipelineStore((state) => state.onEdgesChange);
  const onConnect = usePipelineStore((state) => state.onConnect);

  const addNode = useAddNode();
  const { screenToFlowPosition } = useReactFlow();

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const isValidConnection = useCallback(
    (connection) => isConnectionValid(connection, nodes, DEFINITIONS_BY_TYPE),
    [nodes]
  );

  // Tint each minimap node with its category accent, resolving the CSS token to a
  // concrete color (an SVG fill attribute can't read a `var()`). Cached per type.
  const minimapNodeColor = useMemo(() => {
    const cache = {};
    return (node) => {
      if (!(node.type in cache)) {
        const accent = DEFINITIONS_BY_TYPE[node.type]?.accent;
        cache[node.type] = resolveCssVar(accent) || '#2a3651';
      }
      return cache[node.type];
    };
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const raw = event.dataTransfer.getData('application/reactflow');
      if (!raw) return;

      const { nodeType } = JSON.parse(raw);
      if (!nodeType) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addNode(nodeType, position);
    },
    [screenToFlowPosition, addNode]
  );

  return (
    <div className={styles.canvas}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        onDrop={onDrop}
        onDragOver={onDragOver}
        proOptions={proOptions}
        snapToGrid
        snapGrid={[GRID, GRID]}
        connectionLineType="smoothstep"
        defaultEdgeOptions={{ type: 'smoothstep' }}
        fitView
      >
        <Background variant={BackgroundVariant.Dots} gap={GRID} size={1} color="#2a3651" />
        <Controls showInteractive={false} />
        <MiniMap pannable zoomable nodeColor={minimapNodeColor} maskColor="rgba(11,15,26,0.7)" />
      </ReactFlow>

      {nodes.length === 0 && (
        <div className={styles.empty} aria-hidden="true">
          <span className={styles.emptyIcon}>
            <Icon name="llm" size={22} />
          </span>
          <p className={styles.emptyTitle}>Build your pipeline</p>
          <p className={styles.emptyHint}>
            Drag a node from the palette — or focus one and press Enter — to begin.
          </p>
        </div>
      )}
    </div>
  );
}
