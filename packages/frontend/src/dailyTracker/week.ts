import { shiftDays, toISODate, todayISO } from '../app/util/date';
import { nutrientValue, sumNutrients } from '../nutrition/nutrients';
import { DailyMealEntry } from './types';

const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export interface WeekDay {
  dateStr: string;
  name: string;
  num: number;
}

/** Janela de 7 dias terminando no sábado da semana selecionada, ou hoje se antes disso. */
export function getWeekWindow(selectedDate: string, today: string): WeekDay[] {
  const d = new Date(selectedDate + 'T12:00:00');
  const todayD = new Date(today + 'T12:00:00');
  const saturday = new Date(d);
  saturday.setDate(d.getDate() - d.getDay() + 6);
  const windowEnd = saturday <= todayD ? saturday : todayD;
  const windowStart = new Date(windowEnd);
  windowStart.setDate(windowEnd.getDate() - 6);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(windowStart);
    day.setDate(windowStart.getDate() + i);
    return { dateStr: toISODate(day), name: DAY_NAMES[day.getDay()], num: day.getDate() };
  });
}

/** "Hoje", "Ontem" ou dd/mm/aaaa. */
export function formatDateLabel(dateStr: string): string {
  const today = todayISO();
  if (dateStr === today) return 'Hoje';
  if (dateStr === shiftDays(today, -1)) return 'Ontem';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

/** dd/mm */
export const shortDate = (dateStr: string) => dateStr.split('-').reverse().slice(0, 2).join('/');

/** Calorias somadas dos lançamentos que têm nutrientes. */
export function caloriesOf(list: DailyMealEntry[], dvMap: Record<string, number>): number {
  const withNutrients = list.filter(e => e.nutrients.length > 0);
  if (withNutrients.length === 0) return 0;
  return nutrientValue(sumNutrients(withNutrients.map(e => e.nutrients), dvMap), 'calories');
}
