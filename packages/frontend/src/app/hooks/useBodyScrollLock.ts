import { useEffect } from 'react';

/** Trava a rolagem da página enquanto `active` (modal aberto). */
export function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    document.body.style.overflow = active ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [active]);
}
