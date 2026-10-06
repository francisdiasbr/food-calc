import { useCallback, useState } from 'react';

/** Aviso temporário: `show()` liga e desliga sozinho depois de `duration` ms. */
export function useToast(duration = 2500) {
  const [visible, setVisible] = useState(false);
  const show = useCallback(() => {
    setVisible(true);
    setTimeout(() => setVisible(false), duration);
  }, [duration]);
  return { visible, show };
}
