/** Data local no formato `YYYY-MM-DD` (não usa UTC, para não virar o dia à noite). */
export function toISODate(d: Date): string {
  return `${monthKey(d)}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Mês local no formato `YYYY-MM`. */
export function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** Desloca uma data `YYYY-MM-DD` em N dias (negativo volta no tempo). */
export function shiftDays(iso: string, days: number): string {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return toISODate(d);
}
