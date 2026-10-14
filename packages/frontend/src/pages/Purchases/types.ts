import { PaymentMethod, Store } from '../../types';

/** Rótulos das formas de pagamento (as chaves vêm de PAYMENT_METHODS em types.ts) */
export const PAYMENT_LABELS: Record<Exclude<PaymentMethod, ''>, string> = {
  fernando: 'Fernando',
  pix: 'PIX',
  va: 'VA',
};

/** Rótulos das lojas de comparação (as chaves vêm de STORES em types.ts) */
export const STORE_LABELS: Record<Store, string> = {
  atacadao: 'Atacadão',
  carrefour: 'Carrefour',
};

export interface CreditBalance {
  /** Saldo acumulado do cartão após este período (sobra ou débito dos períodos anteriores incluídos) */
  cardBalance: number;
  creditId: string;
  remaining: number;
  used: number;
}

export interface ManualItem {
  name: string;
  price: string;
}

/** Props comuns dos formulários inline (crédito e compra manual) */
export interface InlineFormProps<T> {
  onCancel: () => void;
  onError: (message: string) => void;
  onSaved: (saved: T) => void;
}

export const MONTH_NAMES: Record<string, string> = {
  '01': 'Janeiro', '02': 'Fevereiro', '03': 'Março', '04': 'Abril',
  '05': 'Maio', '06': 'Junho', '07': 'Julho', '08': 'Agosto',
  '09': 'Setembro', '10': 'Outubro', '11': 'Novembro', '12': 'Dezembro',
};
