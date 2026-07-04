import { forwardRef } from 'react';

import styles from './Button.module.css';

/**
 * Design-system button. Variants map to semantic intents; never style buttons
 * ad hoc elsewhere. Forwards a ref to the underlying `<button>` (e.g. so callers
 * can restore focus to it).
 *
 * @param {object} props
 * @param {'primary'|'ghost'} [props.variant]
 * @param {boolean} [props.loading]
 */
export const Button = forwardRef(function Button(
  { variant = 'primary', loading = false, disabled = false, className = '', children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={`${styles.button} ${styles[variant]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {children}
    </button>
  );
});
