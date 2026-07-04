import { createNodeType } from './createNodeType';
import { inputNode } from './definitions/input';
import { outputNode } from './definitions/output';
import { llmNode } from './definitions/llm';
import { textNode } from './definitions/text';
import { filterNode } from './definitions/filter';
import { mathNode } from './definitions/math';
import { apiNode } from './definitions/api';
import { noteNode } from './definitions/note';
import { conditionalNode } from './definitions/conditional';

/**
 * @typedef {object} NodeHandleDef
 * @property {string} id
 * @property {'source'|'target'} type
 * @property {'left'|'right'|'top'|'bottom'} position
 * @property {string} [label]
 * @property {string} [dataType]   Compatibility tag for connection validation ('any' if omitted).
 *
 * @typedef {object} NodeField
 * @property {string} key
 * @property {string} label
 * @property {'text'|'select'|'textarea'|'number'} [type]
 * @property {Array<string|{value:string,label:string}>} [options]
 * @property {string} [placeholder]
 * @property {unknown|((ctx:{id:string})=>unknown)} [defaultValue]
 *
 * @typedef {object} NodeDefinition
 * @property {string} type            Unique node type key.
 * @property {string} label           Toolbar label.
 * @property {string} group           Toolbar grouping.
 * @property {string} icon            Icon name.
 * @property {string} accent          CSS color (token reference).
 * @property {string} title           Header title.
 * @property {string} [description]
 * @property {NodeField[]} [fields]
 * @property {NodeHandleDef[]} [handles]
 * @property {(values:Record<string,unknown>,ctx:{id:string})=>NodeHandleDef[]} [deriveHandles]
 * @property {(values:Record<string,unknown>)=>number} [getWidth]
 */

/**
 * The one place a node type is registered. Adding a node = import its definition
 * and append it here. Everything else (canvas rendering, toolbar palette,
 * ReactFlow `nodeTypes`) is derived from this list.
 * @type {NodeDefinition[]}
 */
export const NODE_DEFINITIONS = [
  inputNode,
  llmNode,
  outputNode,
  textNode,
  filterNode,
  mathNode,
  conditionalNode,
  apiNode,
  noteNode,
];

/** Definitions keyed by type, for lookups (e.g. connection validation). */
export const DEFINITIONS_BY_TYPE = Object.fromEntries(
  NODE_DEFINITIONS.map((definition) => [definition.type, definition])
);

/** ReactFlow `nodeTypes` map: `{ [type]: Component }`. */
export const nodeTypes = Object.fromEntries(
  NODE_DEFINITIONS.map((definition) => [
    definition.type,
    createNodeType(definition),
  ])
);

/** Toolbar entries grouped by category, preserving definition order. */
export const TOOLBAR_GROUPS = NODE_DEFINITIONS.reduce((groups, definition) => {
  const { group, type, label, icon, accent } = definition;
  (groups[group] ??= []).push({ type, label, icon, accent });
  return groups;
}, {});
