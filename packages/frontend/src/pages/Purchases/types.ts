
export interface ReceiptProduct {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

export interface PricePerUnit {
  value: number;
  label: string;
}

export interface CompareOption {
  name: string;
  price: number | null;
  link: string | null;
  pricePerUnit: PricePerUnit | null;
}

export interface CompareResult {
  receiptName: string;
  receiptUnitPrice: number;
  receiptUnit: string;
  receiptPricePerUnit: PricePerUnit | null;
  receiptActualBase: number | null;
  options: CompareOption[];
}

export type PaymentMethod = 'va' | 'pix' | 'fernando' | '';
export const PAYMENT_METHODS: Exclude<PaymentMethod, ''>[] = ['va', 'pix', 'fernando'];
export const PAYMENT_LABELS: Record<Exclude<PaymentMethod, ''>, string> = {
  va: 'VA',
  pix: 'PIX',
  fernando: 'Fernando',
};

export type Store = 'atacadao' | 'carrefour';
export const STORE_LABELS: Record<Store, string> = {
  atacadao: 'Atacadão',
  carrefour: 'Carrefour',
};

export interface ParsedReceipt {
  chave?: string;
  store: { name: string; cnpj: string; address: string };
  issuedAt: string;
  number: string;
  series: string;
  total: number;
  discount: number;
  products: ReceiptProduct[];
}

export interface Receipt extends ParsedReceipt {
  _id: string;
  url: string;
  month: string;
  paymentMethod: PaymentMethod;
}

export interface CreditEntry {
  _id: string;
  date: string;
  amount: number;
  description: string;
  month: string;
}

export interface CreditBalance {
  creditId: string;
  used: number;
  remaining: number;
  /** Saldo acumulado do cartão após este período (sobra ou débito dos períodos anteriores incluídos) */
  cardBalance: number;
}

export interface ManualItem {
  name: string;
  price: string;
}

export const MONTH_NAMES: Record<string, string> = {
  '01': 'Janeiro', '02': 'Fevereiro', '03': 'Março', '04': 'Abril',
  '05': 'Maio', '06': 'Junho', '07': 'Julho', '08': 'Agosto',
  '09': 'Setembro', '10': 'Outubro', '11': 'Novembro', '12': 'Dezembro',
};
