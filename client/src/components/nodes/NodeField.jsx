import { useId } from 'react';

import { AutoResizeTextarea } from './AutoResizeTextarea';
import styles from './BaseNode.module.css';

/**
 * Renders a single labelled form control from a field definition. The set of
 * supported field types is closed and declarative — adding a control type is a
 * one-line addition here, and every node gets it for free.
 *
 * @param {object} props
 * @param {import('../../features/pipeline/nodes/registry').NodeField} props.field
 * @param {unknown} props.value
 * @param {(value: unknown) => void} props.onChange
 */
export function NodeField({ field, value, onChange }) {
  const id = useId();
  const controlId = `${id}-${field.key}`;
  const { label, type = 'text', options = [], placeholder } = field;

  const control = () => {
    switch (type) {
      case 'select':
        return (
          <select
            id={controlId}
            className={styles.control}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
          >
            {options.map((option) => (
              <option key={option.value ?? option} value={option.value ?? option}>
                {option.label ?? option}
              </option>
            ))}
          </select>
        );
      case 'textarea':
        return (
          <AutoResizeTextarea
            id={controlId}
            className={`${styles.control} ${styles.textarea}`}
            value={value ?? ''}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
        );
      case 'number':
        return (
          <input
            id={controlId}
            type="number"
            className={styles.control}
            value={value ?? ''}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
        );
      default:
        return (
          <input
            id={controlId}
            type="text"
            className={styles.control}
            value={value ?? ''}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
        );
    }
  };

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={controlId}>
        {label}
      </label>
      {control()}
    </div>
  );
}
