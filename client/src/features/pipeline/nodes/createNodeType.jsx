import { useEffect, useMemo } from 'react';
import { useUpdateNodeInternals } from 'reactflow';

import { BaseNode } from '../../../components/nodes/BaseNode';
import { usePipelineStore } from '../store/pipelineStore';
import { resolveHandles, resolveValues } from './handles';

/**
 * Turn a declarative node `definition` into a ReactFlow node component.
 *
 * This factory is the single adapter between the presentational `BaseNode` and
 * the app's runtime concerns (store, ReactFlow internals). Every node in the
 * app is produced here, so cross-cutting behavior — field resolution, dynamic
 * handles, internals syncing — is written once and shared by all node types.
 *
 * @param {import('./registry').NodeDefinition} definition
 */
export function createNodeType(definition) {
  function PipelineNode({ id, data, selected }) {
    const updateNodeField = usePipelineStore((state) => state.updateNodeField);
    const removeNode = usePipelineStore((state) => state.removeNode);
    const updateNodeInternals = useUpdateNodeInternals();

    const values = useMemo(
      () => resolveValues(definition, id, data),
      [data, id]
    );

    const handles = useMemo(() => resolveHandles(definition, values), [values]);

    // The classic ReactFlow gotcha: when handles are added/removed at runtime
    // (e.g. the Text node's `{{variable}}` inputs), edges bind to stale handle
    // geometry unless we explicitly ask ReactFlow to recompute node internals.
    const handleSignature = handles.map((h) => `${h.type}:${h.id}`).join('|');
    useEffect(() => {
      updateNodeInternals(id);
    }, [id, handleSignature, updateNodeInternals]);

    const width = definition.getWidth?.(values);

    return (
      <BaseNode
        definition={definition}
        values={values}
        handles={handles}
        selected={selected}
        width={width}
        onFieldChange={(key, value) => updateNodeField(id, key, value)}
        onDelete={() => removeNode(id)}
      />
    );
  }

  PipelineNode.displayName = `Node(${definition.type})`;
  return PipelineNode;
}
