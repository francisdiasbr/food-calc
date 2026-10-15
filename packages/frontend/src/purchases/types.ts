// Espelho de models/Receipt.ts, models/Credit.ts e services/priceCompare.ts do backend
export interface ReceiptProduct {
  name: string;
  quantity: number;
  total: number;
  unit: string;
  unitPrice: number;
}

export interface ReceiptStore {
  address: string;
  cnpj: string;
  name: string;
}

export interface PricePerUnit {
  label: string;
  value: number;
}

export interface CompareOption {
  link: string | null;
  name: string;
  price: number | null;
  pricePerUnit: PricePerUnit | null;
}

export interface CompareResult {
  options: CompareOption[];
  receiptActualBase: number | null;
  receiptName: string;
  receiptPricePerUnit: PricePerUnit | null;
  receiptUnit: string;
  receiptUnitPrice: number;
}

/** Formas de pagamento na ordem de exibição; '' = não informada */
export const PAYMENT_METHODS = ['va', 'pix', 'fernando'] as const;
export type PaymentMethod = typeof PAYMENT_METHODS[number] | '';

/** Lojas de comparação na ordem de exibição */
export const STORES = ['atacadao', 'carrefour'] as const;
export type Store = typeof STORES[number];

export interface ParsedReceipt {
  chave?: string;
  discount: number;
  issuedAt: string;
  number: string;
  products: ReceiptProduct[];
  series: string;
  store: ReceiptStore;
  total: number;
}

export interface Receipt extends ParsedReceipt {
  _id: string;
  month: string;
  paymentMethod: PaymentMethod;
  url: string;
}

export interface CreditEntry {
  _id: string;
  amount: number;
  date: string;
  description: string;
  month: string;
}

// ---------- Só da tela

/** Rótulos das formas de pagamento (as chaves vêm de PAYMENT_METHODS, acima) */
export const PAYMENT_LABELS: Record<Exclude<PaymentMethod, ''>, string> = {
  fernando: 'Fernando',
  pix: 'PIX',
  va: 'VA',
};

/** Rótulos das lojas de comparação (as chaves vêm de STORES, acima) */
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
