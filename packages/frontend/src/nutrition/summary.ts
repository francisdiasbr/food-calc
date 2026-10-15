import { DaySummary } from '../dailyTracker/types';

/** Média diária de um nutriente sobre os dias com registro (0 se não houver dias). */
export function avgNutrient(summary: DaySummary[], key: string): number {
  if (summary.length === 0) return 0;
  return summary.reduce((sum, day) => sum + (day.nutrients[key] || 0), 0) / summary.length;
}
