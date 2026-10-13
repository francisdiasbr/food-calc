import { useCallback, useState } from 'react';

/** Aviso temporário: `show(message?)` liga e desliga sozinho depois de `duration` ms. */
export function useToast(duration = 2500) {
  const [message, setMessage] = useState<string | null>(null);
  const show = useCallback((text = '') => {
    setMessage(text);
    setTimeout(() => setMessage(null), duration);
  }, [duration]);
  return { message, show, visible: message !== null };
}
