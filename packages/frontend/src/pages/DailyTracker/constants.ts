export type Period = 'manha' | 'almoco' | 'tarde' | 'noite';

export const PERIODS: Period[] = ['manha', 'almoco', 'tarde', 'noite'];

export const PERIOD_LABELS: Record<Period, string> = {
  manha: 'Manhã',
  almoco: 'Almoço',
  tarde: 'Tarde',
  noite: 'Noite',
};

// Classifica o período pelo horário da inserção (usado no lançamento rápido da Home)
export function periodForHour(hour: number): Period {
  if (hour < 11) return 'manha';
  if (hour < 15) return 'almoco';
  if (hour < 18) return 'tarde';
  return 'noite';
}

export const MACRO_KEYS = [
  { key: 'protein', label: 'Proteína',     color: '#ef4444' },
  { key: 'carbs',   label: 'Carboidratos', color: '#f59e0b' },
  { key: 'fat',     label: 'Gordura',      color: '#6366f1' },
  { key: 'fiber',   label: 'Fibra',        color: '#22c55e' },
];

export const VITAMIN_KEYS = [
  { key: 'vitaminA',   label: 'A',   fullLabel: 'Vitamina A (Retinol)',           color: '#ef4444' },
  { key: 'vitaminB1',  label: 'B1',  fullLabel: 'Vitamina B1 (Tiamina)',          color: '#94a3b8' },
  { key: 'vitaminB2',  label: 'B2',  fullLabel: 'Vitamina B2 (Riboflavina)',      color: '#f59e0b' },
  { key: 'vitaminB3',  label: 'B3',  fullLabel: 'Vitamina B3 (Niacina)',          color: '#eab308' },
  { key: 'vitaminB5',  label: 'B5',  fullLabel: 'Vitamina B5 (Ác. Pantotênico)', color: '#ec4899' },
  { key: 'vitaminB6',  label: 'B6',  fullLabel: 'Vitamina B6 (Piridoxina)',       color: '#84cc16' },
  { key: 'vitaminB7',  label: 'B7',  fullLabel: 'Vitamina B7 (Biotina)',          color: '#34d399' },
  { key: 'vitaminB8',  label: 'B8',  fullLabel: 'Vitamina B8 (Colina)',           color: '#a3e635' },
  { key: 'vitaminB9',  label: 'B9',  fullLabel: 'Vitamina B9 (Folato)',           color: '#8b5cf6' },
  { key: 'vitaminB12', label: 'B12', fullLabel: 'Vitamina B12 (Cobalamina)',      color: '#22c55e' },
  { key: 'vitaminC',   label: 'C',   fullLabel: 'Vitamina C (Ác. Ascórbico)',    color: '#f97316' },
  { key: 'vitaminD',   label: 'D',   fullLabel: 'Vitamina D (Calciferol)',        color: '#06b6d4' },
  { key: 'vitaminE',   label: 'E',   fullLabel: 'Vitamina E (Tocoferol)',         color: '#3b82f6' },
  { key: 'vitaminK',   label: 'K',   fullLabel: 'Vitamina K (Filoquinona)',       color: '#6366f1' },
];

export const MINERAL_KEYS = [
  { key: 'sodium',     label: 'Sódio',     color: '#94a3b8' },
  { key: 'calcium',    label: 'Cálcio',    color: '#3b82f6' },
  { key: 'iron',       label: 'Ferro',     color: '#ef4444' },
  { key: 'magnesium',  label: 'Magnésio',  color: '#8b5cf6' },
  { key: 'phosphorus', label: 'Fósforo',   color: '#f59e0b' },
  { key: 'potassium',  label: 'Potássio',  color: '#22c55e' },
  { key: 'zinc',       label: 'Zinco',     color: '#ec4899' },
  { key: 'copper',     label: 'Cobre',     color: '#92400e' },
  { key: 'manganese',  label: 'Manganês',  color: '#166534' },
  { key: 'selenium',   label: 'Selênio',   color: '#6366f1' },
];
