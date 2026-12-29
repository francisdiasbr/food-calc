import { CreditEntry } from '../models/CreditEntry.js';
import { toMonth } from '../utils/dates.js';

/** Recarga que cai no cartão no último dia de todo mês. */
export const MONTHLY_CREDIT = { amount: 682, description: 'Vale Alimentação' };

// Meia-noite de Brasília (UTC-3) do último dia do mês: o mesmo horário que o formulário de crédito grava
const monthEnd = (year: number, monthIndex: number) => new Date(Date.UTC(year, monthIndex + 1, 0, 3));

/** Fins de mês já ocorridos, do mês do primeiro crédito até `now`, cujo mês ainda não tem crédito. */
export function dueMonthEnds(first: Date, creditedMonths: Set<string>, now: Date): Date[] {
  const year = first.getUTCFullYear();
  const due: Date[] = [];
  for (let month = first.getUTCMonth(); monthEnd(year, month) <= now; month++) {
    const end = monthEnd(year, month);
    if (!creditedMonths.has(toMonth(end))) due.push(end);
  }
  return due;
}

async function createDueCredits() {
  const credits = await CreditEntry.find({}, { date: 1, month: 1 }).sort({ date: 1 }).lean();
  if (credits.length === 0) return;

  const due = dueMonthEnds(credits[0].date, new Set(credits.map(c => c.month)), new Date());
  if (due.length === 0) return;

  await CreditEntry.insertMany(due.map(date => ({ ...MONTHLY_CREDIT, date, month: toMonth(date) })));
  console.log(`[Credits] Recarga automática: ${due.map(toMonth).join(', ')}`);
}

// Listagens simultâneas (ex.: StrictMode montando a tela duas vezes) dividem a mesma execução e não duplicam o crédito
let pending: Promise<void> | null = null;

/** Cria a recarga de cada fim de mês que já passou e ficou sem crédito. */
export function ensureMonthlyCredits(): Promise<void> {
  pending ??= createDueCredits().finally(() => { pending = null; });
  return pending;
}
