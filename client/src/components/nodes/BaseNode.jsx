import { Handle, Position } from 'reactflow';

import { Icon } from '../ui/Icon';
import { NodeField } from './NodeField';
import styles from './BaseNode.module.css';

const POSITION_MAP = {
  left: Position.Left,
  right: Position.Right,
  top: Position.Top,
  bottom: Position.Bottom,
};

/**
 * Distribute handles evenly along their edge so multiple handles on the same
 * side never overlap. Returns a `top` percentage per handle.
 */
function withOffsets(handles) {
  const bySide = handles.reduce((acc, handle) => {
    (acc[handle.position] ??= []).push(handle);
    return acc;
  }, {});

  return handles.map((handle) => {
    const siblings = bySide[handle.position];
    const index = siblings.indexOf(handle);
    const top = ((index + 1) / (siblings.length + 1)) * 100;
    return { ...handle, top };
  });
}

/**
 * Presentational node shell. It renders a header, an optional description, a set
 * of declarative fields, optional custom body content, and connection handles —
 * all driven by a node `definition`. It owns no state and knows nothing about
 * the store or ReactFlow instance; the `createNodeType` factory wires those in.
 *
 * @param {object} props
 * @param {object} props.definition   Static node definition (title, icon, accent…).
 * @param {Record<string, unknown>} props.values  Resolved field values.
 * @param {Array} props.handles       Handles to render (static + derived).
 * @param {boolean} props.selected
 * @param {number} [props.width]
 * @param {(key: string, value: unknown) => void} props.onFieldChange
 * @param {React.ReactNode} [props.children]  Custom body content.
 */
export function BaseNode({
  definition,
  values,
  handles = [],
  selected = false,
  width,
  onFieldChange,
  onDelete,
  children,
}) {
  const { title, icon, accent, description, fields = [] } = definition;
  const positioned = withOffsets(handles);

  return (
    <div
      className={`${styles.node} ${selected ? styles.selected : ''}`}
      style={{ width, '--node-accent': accent }}
    >
      <header className={styles.header}>
        {icon && (
          <span className={styles.iconBadge}>
            <Icon name={icon} size={14} />
          </span>
        )}
        <span className={styles.title}>{title}</span>
        <span className={styles.headerAccent} aria-hidden="true" />
        {onDelete && (
          <button
            type="button"
            className={`${styles.deleteButton} nodrag`}
            aria-label={`Delete ${title} node`}
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            <Icon name="trash" size={14} />
          </button>
        )}
      </header>

      <div className={styles.body}>
        {description && <p className={styles.description}>{description}</p>}
        {fields.map((field) => (
          <NodeField
            key={field.key}
            field={field}
            value={values[field.key]}
            onChange={(value) => onFieldChange(field.key, value)}
          />
        ))}
        {children}
      </div>

      {positioned.map((handle) => {
        const side = handle.position === 'right' ? 'Right' : 'Left';
        return (
          <div key={`${handle.type}-${handle.id}`}>
            <Handle
              type={handle.type}
              position={POSITION_MAP[handle.position] ?? Position.Left}
              id={handle.id}
              style={{ top: `${handle.top}%` }}
            />
            {handle.label && (
              <span
                className={`${styles.handleLabel} ${
                  side === 'Right' ? styles.handleLabelRight : styles.handleLabelLeft
                }`}
                style={{ top: `${handle.top}%` }}
              >
                {handle.label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
