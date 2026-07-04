import { useEffect, useRef, useState } from 'react';

import { usePipelineStore } from '../store/pipelineStore';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';

const CONFIRM_TIMEOUT_MS = 3000;

/**
 * Clears the canvas, guarded by a two-step confirm on the button itself (there is
 * no undo yet, so a single misclick shouldn't wipe a pipeline). Disabled when the
 * canvas is already empty; reverts if the user looks away or waits too long.
 */
export function ClearButton() {
  const clear = usePipelineStore((state) => state.clear);
  const isEmpty = usePipelineStore((state) => state.nodes.length === 0);
  const [confirming, setConfirming] = useState(false);
  const timer = useRef(null);

  const cancel = () => {
    clearTimeout(timer.current);
    setConfirming(false);
  };

  useEffect(() => cancel, []);

  const handleClick = () => {
    if (!confirming) {
      setConfirming(true);
      timer.current = setTimeout(() => setConfirming(false), CONFIRM_TIMEOUT_MS);
      return;
    }
    cancel();
    clear();
  };

  return (
    <Button
      variant="ghost"
      onClick={handleClick}
      onBlur={cancel}
      disabled={isEmpty}
      aria-label={confirming ? 'Confirm clearing the canvas' : 'Clear canvas'}
    >
      <Icon name={confirming ? 'alert' : 'trash'} size={15} />
      {confirming ? 'Confirm?' : 'Clear'}
    </Button>
  );
}
