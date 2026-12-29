import { shiftDays } from '../app/util/date';
import { Period, PhaseKey } from './types';

/** Quantos ciclos recentes entram na média. */
const RECENT = 12;
/** Intervalo acima disso indica um mês sem registro, não um ciclo. */
const MAX_CYCLE = 40;

/** Dias de `from` até `to` (`YYYY-MM-DD`). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

const average = (values: number[], fallback: number) =>
  values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : fallback;

/** Períodos do mais recente ao mais antigo, com a duração e o intervalo desde o anterior. */
export function history(periods: Period[]) {
  const sorted = [...periods].sort((a, b) => b.start.localeCompare(a.start));
  return sorted.map((period, i) => ({
    ...period,
    cycle: sorted[i + 1] ? daysBetween(sorted[i + 1].start, period.start) : null,
    length: daysBetween(period.start, period.end) + 1,
  }));
}

export function phaseOf(day: number, cycleLength: number, periodLength: number): PhaseKey {
  // A ovulação costuma ocorrer cerca de 14 dias antes da menstruação seguinte
  const ovulation = cycleLength - 14;
  if (day <= periodLength) return 'menstrual';
  if (day < ovulation - 1) return 'follicular';
  if (day <= ovulation + 1) return 'ovulation';
  return 'luteal';
}

/** Situação do ciclo em `today`; null sem nenhum período já iniciado. */
export function cycleStatus(periods: Period[], today: string) {
  const past = history(periods).filter(p => p.start <= today);
  if (past.length === 0) return null;

  const cycles = past.flatMap(p => (p.cycle !== null && p.cycle <= MAX_CYCLE ? [p.cycle] : []));
  const cycleLength = average(cycles.slice(0, RECENT), 28);
  const periodLength = average(past.slice(0, RECENT).map(p => p.length), 5);
  const [last] = past;
  const day = daysBetween(last.start, today) + 1;
  const nextStart = shiftDays(last.start, cycleLength);
  // No período em curso vale o fim registrado, não a média
  const phase = today <= last.end ? 'menstrual' : phaseOf(day, cycleLength, periodLength);

  return { cycleLength, day, daysToNext: daysBetween(today, nextStart), nextStart, periodLength, phase };
}
