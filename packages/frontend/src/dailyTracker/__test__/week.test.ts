import { afterEach, describe, expect, it, vi } from 'vitest';
import { DailyMealEntry } from '../types';
import { caloriesOf, formatDateLabel, getWeekWindow, shortDate } from '../week';

afterEach(() => { vi.useRealTimers(); });

describe('getWeekWindow', () => {
  it('termina no sábado da semana selecionada', () => {
    const days = getWeekWindow('2026-10-07', '2026-10-30');
    expect(days.map(d => d.dateStr)).toEqual(['2026-10-04', '2026-10-05', '2026-10-06', '2026-10-07', '2026-10-08', '2026-10-09', '2026-10-10']);
    expect(days[0].name).toBe('Dom');
  });

  it('termina hoje quando o sábado ainda não chegou', () => {
    const days = getWeekWindow('2026-10-14', '2026-10-15');
    expect(days[6].dateStr).toBe('2026-10-15');
    expect(days[0].dateStr).toBe('2026-10-09');
  });
});

describe('formatDateLabel', () => {
  it('usa Hoje e Ontem e, fora disso, dd/mm/aaaa', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-10-15T12:00:00'));
    expect(formatDateLabel('2026-10-15')).toBe('Hoje');
    expect(formatDateLabel('2026-10-14')).toBe('Ontem');
    expect(formatDateLabel('2026-10-01')).toBe('01/10/2026');
  });
});

describe('shortDate', () => {
  it('devolve dd/mm', () => { expect(shortDate('2026-10-05')).toBe('05/10'); });
});

describe('caloriesOf', () => {
  const entry = (calories: number | null): DailyMealEntry => ({
    _id: String(calories), date: '2026-10-15', food: 'x', period: 'manha', quantity: '1',
    nutrients: calories === null ? [] : [{ dv: 2000, key: 'calories', label: 'Calorias', percent: 0, unit: 'kcal', value: calories }],
  });

  it('soma as calorias dos lançamentos com nutrientes', () => {
    expect(caloriesOf([entry(100), entry(250), entry(null)], { calories: 2000 })).toBe(350);
    expect(caloriesOf([entry(null)], {})).toBe(0);
  });
});
