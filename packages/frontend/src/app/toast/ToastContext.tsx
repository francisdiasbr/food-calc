import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as S from './styles';

/** Níveis do aviso, como o Severity do toast/ do siga-front (só os que o app usa). */
export type Severity = 'error' | 'info' | 'success';

export interface ToastOptions {
  /** Mostra o × de fechar (só no `info`). */
  closable?: boolean;
  /** Tempo na tela em ms; o padrão depende do nível. */
  duration?: number;
  /** Chamado quando o aviso some, pelo tempo ou pelo ×. */
  onClose?: () => void;
}

type Show = (message: ReactNode, options?: ToastOptions) => void;

interface ToastApi {
  error: Show;
  info: Show;
  success: Show;
}

interface Current extends ToastOptions {
  message: ReactNode;
  severity: Severity;
  visible: boolean;
}

const DURATION: Record<Severity, number> = { error: 4000, info: 4000, success: 2500 };

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Aviso global, como o toast/ do siga-front (sem Redux): qualquer tela ou contexto chama
 * `useToast().error(...)`. Um aviso por vez; um novo substitui o anterior. O valor do contexto é estável,
 * então mostrar um aviso não re-renderiza quem só dispara avisos.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Current | null>(null);
  const current = useRef<Current | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    const shown = current.current;
    if (!shown?.visible) return;
    current.current = { ...shown, visible: false };
    setToast(current.current);
    shown.onClose?.();
  }, []);

  const api = useMemo<ToastApi>(() => {
    const show = (severity: Severity): Show => (message, options = {}) => {
      window.clearTimeout(timer.current);
      current.current = { ...options, message, severity, visible: true };
      setToast(current.current);
      timer.current = window.setTimeout(hide, options.duration ?? DURATION[severity]);
    };
    return { error: show('error'), info: show('info'), success: show('success') };
  }, [hide]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast && createPortal(<ToastView onClose={hide} toast={toast} />, document.body)}
    </ToastContext.Provider>
  );
}

// `info` só existe enquanto visível; `success` e `error` ficam montados para sumir com transição
function ToastView({ onClose, toast }: { onClose: () => void; toast: Current }) {
  if (toast.severity === 'info') {
    if (!toast.visible) return null;
    return (
      <S.Info>
        {toast.message}
        {toast.closable && <S.Close onClick={onClose}>×</S.Close>}
      </S.Info>
    );
  }
  const Box = toast.severity === 'error' ? S.ErrorBox : S.Success;
  return <Box $visible={toast.visible} role={toast.severity === 'error' ? 'alert' : 'status'}>{toast.message}</Box>;
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast fora do ToastProvider');
  return ctx;
}
