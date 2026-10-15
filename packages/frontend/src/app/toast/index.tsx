import { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import * as S from './styles';

export { useToast } from './useToast';

/** Níveis do aviso, como o Severity do toast do siga-front (só os que o app usa). */
export type Severity = 'info' | 'success';

interface Props {
  children: ReactNode;
  /** Só em `info`: mostra o × de fechar. */
  onClose?: () => void;
  severity: Severity;
  visible: boolean;
}

/** Aviso flutuante no topo da tela, em portal no body. Use com `useToast` para o tempo de exibição. */
export function Toast({ children, onClose, severity, visible }: Props) {
  if (severity === 'info') {
    if (!visible) return null;
    return createPortal(
      <S.Info>
        {children}
        {onClose && <S.Close onClick={onClose}>×</S.Close>}
      </S.Info>,
      document.body
    );
  }
  return createPortal(<S.Success $visible={visible}>{children}</S.Success>, document.body);
}
