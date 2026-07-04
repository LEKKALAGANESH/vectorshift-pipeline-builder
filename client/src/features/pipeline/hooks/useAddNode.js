import { useCallback } from 'react';

import { usePipelineStore } from '../store/pipelineStore';

/**
 * Returns a stable `addNode(type, position)` that mints an id and inserts a node.
 * Shared by drag-and-drop (canvas) and keyboard/click activation (toolbar) so the
 * creation logic lives in exactly one place.
 */
export function useAddNode() {
  const addNode = usePipelineStore((state) => state.addNode);
  const getNodeId = usePipelineStore((state) => state.getNodeId);

  return useCallback(
    (type, position) => {
      const id = getNodeId(type);
      addNode({ id, type, position, data: { id, nodeType: type } });
      return id;
    },
    [addNode, getNodeId]
  );
}
