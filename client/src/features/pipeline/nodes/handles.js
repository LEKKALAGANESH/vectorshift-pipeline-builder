/**
 * Handle resolution + connection validation. Pure functions shared by the node
 * factory (which renders handles) and the canvas (which validates connections),
 * so both agree on exactly what handles a node has — including dynamic ones.
 */

const DEFAULT_DATA_TYPE = 'any';

/** Resolve a definition value that may be a static value or an `(ctx) => value`. */
const resolve = (value, ctx) =>
  typeof value === 'function' ? value(ctx) : value;

/** Resolve a node's field values: stored value, else the field default. */
export function resolveValues(definition, id, data) {
  const values = {};
  for (const field of definition.fields ?? []) {
    values[field.key] = data?.[field.key] ?? resolve(field.defaultValue, { id });
  }
  return values;
}

/** All handles for a node: static handles plus any derived from current values. */
export function resolveHandles(definition, values) {
  const derived = definition.deriveHandles?.(values) ?? [];
  return [...(definition.handles ?? []), ...derived];
}

/** Find a specific handle on a node instance by handle id. */
export function getHandle(node, handleId, definition) {
  if (!definition) return null;
  const values = resolveValues(definition, node.id, node.data);
  const handles = resolveHandles(definition, values);
  return handles.find((handle) => handle.id === handleId) ?? null;
}

/**
 * Two handle data types are compatible if they match, or if either is `any`.
 * Missing data types are treated as `any` (permissive by default).
 */
export function isCompatible(sourceType, targetType) {
  const a = sourceType ?? DEFAULT_DATA_TYPE;
  const b = targetType ?? DEFAULT_DATA_TYPE;
  return a === b || a === DEFAULT_DATA_TYPE || b === DEFAULT_DATA_TYPE;
}

/**
 * Whether a proposed connection is valid: no self-loops, real source→target
 * handles, and compatible data types.
 *
 * @param {{source:string,target:string,sourceHandle:string,targetHandle:string}} connection
 * @param {Array} nodes                 Current canvas nodes.
 * @param {Record<string, object>} definitionsByType
 */
export function isConnectionValid(connection, nodes, definitionsByType) {
  const { source, target, sourceHandle, targetHandle } = connection;
  if (!source || !target || source === target) return false;

  const sourceNode = nodes.find((node) => node.id === source);
  const targetNode = nodes.find((node) => node.id === target);
  if (!sourceNode || !targetNode) return false;

  const sourceDef = getHandle(sourceNode, sourceHandle, definitionsByType[sourceNode.type]);
  const targetDef = getHandle(targetNode, targetHandle, definitionsByType[targetNode.type]);
  if (!sourceDef || !targetDef) return false;
  if (sourceDef.type !== 'source' || targetDef.type !== 'target') return false;

  return isCompatible(sourceDef.dataType, targetDef.dataType);
}
