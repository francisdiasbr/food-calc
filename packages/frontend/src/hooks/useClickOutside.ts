import { RefObject, useEffect, useRef } from 'react';

/**
 * Chama `handler` quando houver mousedown fora do elemento referenciado.
 * Usado para fechar dropdowns e popovers.
 *
 * O handler fica numa ref para que passar uma arrow inline não re-registre
 * o listener a cada render. Passar `enabled: false` quando o alvo está
 * fechado evita manter um listener global por dropdown inativo na página.
 */
export function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  handler: () => void,
  enabled = true,
) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    const onMouseDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) handlerRef.current();
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [ref, enabled]);
}
