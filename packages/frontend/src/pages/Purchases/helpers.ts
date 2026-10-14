import { CompareOption, CompareResult, CreditEntry, Receipt, ReceiptProduct } from '../../types';
import { CreditBalance, MONTH_NAMES } from './types';

export function formatMonth(month: string): string {
  const [year, m] = month.split('-');
  return `${MONTH_NAMES[m] || m} ${year}`;
}

export function formatMonthShort(month: string): string {
  const [year, m] = month.split('-');
  return `${(MONTH_NAMES[m] || m).slice(0, 3).toLowerCase()}/${year.slice(2)}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export function getWeekOfMonth(date: Date): number {
  return Math.ceil(date.getDate() / 7);
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatQty(quantity: number, unit: string): string {
  const n = unit === 'KG' ? quantity.toFixed(3) : String(quantity);
  return `${n} ${unit}`;
}

/** Número digitado com vírgula ou ponto decimal ("682,50" → 682.5); NaN se inválido */
export function parseDecimal(value: string): number {
  return parseFloat(value.replace(',', '.'));
}

/** Identifica um produto da nota para o estado de "já favoritado" */
export function productKey(product: ReceiptProduct): string {
  return `${product.name.toLowerCase()}:${formatQty(product.quantity, product.unit).toLowerCase()}`;
}

/** Recarga mais recente; null sem créditos */
export function latestCredit(credits: CreditEntry[]): CreditEntry | null {
  if (credits.length === 0) return null;
  return credits.reduce((a, b) => (new Date(a.date) > new Date(b.date) ? a : b));
}

export function computeBalances(credits: CreditEntry[], receipts: Receipt[]): Map<string, CreditBalance> {
  const sorted = [...credits].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const result = new Map<string, CreditBalance>();
  let cardBalance = 0;

  sorted.forEach((credit, i) => {
    const from = new Date(credit.date).getTime();
    const to = i + 1 < sorted.length ? new Date(sorted[i + 1].date).getTime() : Infinity;

    const used = receipts
      .filter(r => {
        const t = new Date(r.issuedAt).getTime();
        return t >= from && t < to && r.paymentMethod === 'va';
      })
      .reduce((sum, r) => sum + r.total, 0);

    cardBalance += credit.amount - used;
    result.set(credit._id, { cardBalance, creditId: credit._id, remaining: credit.amount - used, used });
  });

  return result;
}

/** Saldo atual do cartão VA: acumulado após a recarga mais recente */
export function currentCardBalance(credits: CreditEntry[], balances: Map<string, CreditBalance>): number | null {
  const latest = latestCredit(credits);
  if (!latest) return null;
  return balances.get(latest._id)?.cardBalance ?? null;
}

export function calcOptionDiff(r: CompareResult, opt: CompareOption): number | null {
  if (opt.price == null || opt.price <= 0) return null;
  if (!r.receiptPricePerUnit || !opt.pricePerUnit || r.receiptActualBase == null) return null;
  const ppuDiff = r.receiptPricePerUnit.value - opt.pricePerUnit.value;
  const label = r.receiptPricePerUnit.label;
  const divisor = label === '/kg' || label === '/L' ? 1000 : label === '/unid.' ? 1 : 100;
  return ppuDiff * (r.receiptActualBase / divisor);
}
