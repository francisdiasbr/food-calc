import { monthKey } from '../app/util/date';
import { computeBalances, getWeekOfMonth } from './helpers';
import { CreditBalance, CreditEntry, Receipt } from './types';

export type TimelineEvent =
  | { date: string; kind: 'receipt'; receipt: Receipt }
  | { balance: CreditBalance; credit: CreditEntry; date: string; kind: 'credit' };

export interface TimelineWeek {
  events: TimelineEvent[];
  /** Soma das notas da semana (créditos não entram). */
  total: number;
  week: number;
}

export interface TimelineMonth {
  month: string;
  weeks: TimelineWeek[];
}

const byDateDesc = (a: TimelineEvent, b: TimelineEvent) => new Date(b.date).getTime() - new Date(a.date).getTime();

/** Notas e créditos numa linha do tempo: meses e semanas do mais recente ao mais antigo. */
export function buildTimeline(receipts: Receipt[], credits: CreditEntry[]): TimelineMonth[] {
  const balances = computeBalances(credits, receipts);
  const events: TimelineEvent[] = [
    ...receipts.map(r => ({ date: r.issuedAt, kind: 'receipt' as const, receipt: r })),
    ...credits.map(c => ({
      balance: balances.get(c._id) ?? { cardBalance: c.amount, creditId: c._id, remaining: c.amount, used: 0 },
      credit: c,
      date: c.date,
      kind: 'credit' as const,
    })),
  ];

  const byMonth = new Map<string, TimelineEvent[]>();
  for (const e of events) {
    const month = monthKey(new Date(e.date));
    byMonth.set(month, [...(byMonth.get(month) ?? []), e]);
  }

  return [...byMonth.keys()].sort().reverse().map(month => {
    const byWeek = new Map<number, TimelineEvent[]>();
    for (const e of byMonth.get(month)!) {
      const week = getWeekOfMonth(new Date(e.date));
      byWeek.set(week, [...(byWeek.get(week) ?? []), e]);
    }
    const weeks = [...byWeek.keys()].sort((a, b) => b - a).map(week => {
      const weekEvents = [...byWeek.get(week)!].sort(byDateDesc);
      const total = weekEvents.reduce((sum, e) => sum + (e.kind === 'receipt' ? e.receipt.total : 0), 0);
      return { events: weekEvents, total, week };
    });
    return { month, weeks };
  });
}

/** Meses anteriores ao atual que têm notas ou créditos (começam recolhidos). */
export function pastMonths(receipts: Receipt[], credits: CreditEntry[]): Set<string> {
  const current = monthKey(new Date());
  const months = [...receipts.map(r => r.issuedAt), ...credits.map(c => c.date)].map(d => monthKey(new Date(d)));
  return new Set(months.filter(m => m < current));
}
