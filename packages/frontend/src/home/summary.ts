import { shiftDays, todayISO } from '../app/util/date';
import { DaySummary } from '../dailyTracker/types';
import { MACRO_KEYS } from '../nutrition/chartNutrients';
import { NUTRIENT_DEF_BY_KEY } from '../nutrition/nutrientDefs';
import { percentOfDv } from '../nutrition/nutrients';
import { avgNutrient } from '../nutrition/summary';

export interface NutrientPercent {
  avgValue: number;
  key: string;
  label: string;
  percent: number;
  shortLabel: string;
  unit: string;
}

// "Vitamina B5 (Ác. Pantotênico)" -> "Vitamina B5", para caber no card
const shortenLabel = (label: string) => label.replace(/\s*\(.*\)\s*$/, '');

/** Data de N dias atrás, incluindo hoje (N=7 -> hoje e os 6 anteriores). */
export const daysAgoISO = (n: number) => shiftDays(todayISO(), -(n - 1));

/** aaaa-mm-dd → dd/mm/aaaa */
export const formatBR = (iso: string) => iso.split('-').reverse().join('/');

/** Média diária de cada nutriente como % do alvo do perfil; nutrientes sem alvo ficam de fora. */
export function avgPercents(summary: DaySummary[], keys: string[], dvMap: Record<string, number>): NutrientPercent[] {
  return keys
    .map(key => NUTRIENT_DEF_BY_KEY.get(key))
    .filter((def): def is NonNullable<typeof def> => !!def && (dvMap[def.key] ?? 0) > 0)
    .map(def => {
      const avgValue = avgNutrient(summary, def.key);
      return {
        avgValue: parseFloat(avgValue.toFixed(2)),
        key: def.key,
        label: def.label,
        percent: percentOfDv(avgValue, dvMap[def.key]),
        shortLabel: shortenLabel(def.label),
        unit: def.unit,
      };
    });
}

/** Uma linha por dia para o gráfico: cada macro como % do alvo, e as calorias. */
export function macroPerDay(summary: DaySummary[], dvMap: Record<string, number>): Record<string, string | number>[] {
  return summary.map(day => {
    const [, month, dayOfMonth] = day.date.split('-');
    const row: Record<string, string | number> = { name: `${dayOfMonth}/${month}` };
    for (const macro of MACRO_KEYS) {
      row[macro.key] = percentOfDv(day.nutrients[macro.key] || 0, dvMap[macro.key] || 1);
    }
    row.calories = Math.round(day.nutrients.calories || 0);
    return row;
  });
}
