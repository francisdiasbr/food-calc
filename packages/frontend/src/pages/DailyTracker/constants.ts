import type { Period } from '../../types';

export type { Period };

export const PERIODS: Period[] = ['manha', 'almoco', 'tarde', 'noite'];

export const PERIOD_LABELS: Record<Period, string> = {
  manha: 'Manhã',
  almoco: 'Almoço',
  tarde: 'Tarde',
  noite: 'Noite',
};
