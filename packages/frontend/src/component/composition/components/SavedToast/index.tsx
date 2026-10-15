import { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import * as S from './styles';

/** Aviso "salvo com sucesso" em portal, controlado por `visible`. */
export function SavedToast({ children, visible }: { children: ReactNode; visible: boolean }) {
  return createPortal(<S.Toast $visible={visible}>{children}</S.Toast>, document.body);
}
