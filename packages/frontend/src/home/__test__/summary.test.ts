import { afterEach, describe, expect, it, vi } from 'vitest';
import { DaySummary } from '../../dailyTracker/types';
import { avgPercents, daysAgoISO, formatBR, macroPerDay } from '../summary';

afterEach(() => { vi.useRealTimers(); });

const summary: DaySummary[] = [
  { date: '2026-10-14', nutrients: { calories: 1800.4, carbs: 150, fat: 70, protein: 90 } },
  { date: '2026-10-15', nutrients: { calories: 2200, carbs: 250, fat: 50, protein: 110, vitaminC: 90 } },
];
const dvMap = { calories: 2000, carbs: 250, fat: 60, protein: 100, vitaminC: 75 };

describe('formatBR e daysAgoISO', () => {
  it('formata a data e conta hoje como o primeiro dos N dias', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-10-15T12:00:00'));
    expect(formatBR('2026-10-05')).toBe('05/10/2026');
    expect(daysAgoISO(1)).toBe('2026-10-15');
    expect(daysAgoISO(7)).toBe('2026-10-09');
  });
});

describe('macroPerDay', () => {
  it('gera uma linha por dia com cada macro em % do alvo e as calorias arredondadas', () => {
    const rows = macroPerDay(summary, dvMap);
    expect(rows[0]).toMatchObject({ calories: 1800, name: '14/10' });
    expect(rows[1].calories).toBe(2200);
  });
});

describe('avgPercents', () => {
  it('ignora nutrientes sem alvo e usa a média dos dias com registro', () => {
    const [vitC] = avgPercents(summary, ['vitaminC', 'semAlvo'], dvMap);
    expect(vitC).toMatchObject({ avgValue: 45, key: 'vitaminC' });
    expect(vitC.percent).toBe(60);
  });
});
