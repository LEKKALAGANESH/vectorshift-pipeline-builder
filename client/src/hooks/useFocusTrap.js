import { useEffect } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Trap focus inside a container while it is mounted (for modals/dialogs):
 *  - moves focus to `initialFocusRef` (or the first focusable) on mount,
 *  - cycles Tab / Shift+Tab within the container's focusables,
 *  - calls `onClose` on Escape,
 *  - restores focus to the previously focused element on unmount.
 *
 * @param {object} params
 * @param {React.RefObject<HTMLElement>} params.containerRef
 * @param {() => void} [params.onClose]
 * @param {React.RefObject<HTMLElement>} [params.initialFocusRef]
 * @param {React.RefObject<HTMLElement>} [params.returnFocusRef]  Element to focus on unmount;
 *   falls back to whatever was focused before opening. Useful when the trigger was disabled
 *   (and thus blurred) before the trap mounted.
 */
export function useFocusTrap({ containerRef, onClose, initialFocusRef, returnFocusRef }) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const previouslyFocused = document.activeElement;
    // Snapshot the return target now; its DOM node is stable across re-renders even
    // though the trigger may re-enable (and thus differ from document.activeElement).
    const returnTarget = returnFocusRef?.current ?? previouslyFocused;
    const getFocusables = () =>
      Array.from(container.querySelectorAll(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );

    (initialFocusRef?.current ?? getFocusables()[0] ?? container).focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusables = getFocusables();
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      const outside = !container.contains(active);

      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      returnTarget?.focus?.();
    };
  }, [containerRef, onClose, initialFocusRef, returnFocusRef]);
}
