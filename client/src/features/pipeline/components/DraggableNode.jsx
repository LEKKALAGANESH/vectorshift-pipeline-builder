import { Icon } from '../../../components/ui/Icon';
import styles from './DraggableNode.module.css';

/**
 * A palette entry. Supports two ways to create a node:
 *  - Drag onto the canvas (mouse/desktop), via the HTML5 drag API.
 *  - Click or press Enter/Space (keyboard/touch), via `onActivate` — this is the
 *    accessible path so the app is fully usable without a pointer.
 */
export function DraggableNode({ type, label, icon, accent, onActivate }) {
  const onDragStart = (event) => {
    event.dataTransfer.setData(
      'application/reactflow',
      JSON.stringify({ nodeType: type })
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate(type);
    }
  };

  return (
    <div
      className={styles.node}
      style={{ '--node-accent': accent }}
      draggable
      role="button"
      tabIndex={0}
      aria-label={`Add ${label} node`}
      onDragStart={onDragStart}
      onClick={() => onActivate(type)}
      onKeyDown={onKeyDown}
    >
      <span className={styles.icon}>
        <Icon name={icon} size={15} />
      </span>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
