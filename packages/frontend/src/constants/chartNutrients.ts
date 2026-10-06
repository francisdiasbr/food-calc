// Séries dos gráficos de macros, vitaminas e minerais (Home, Planner e Histórico).
export const MACRO_KEYS = [
  { key: 'protein', label: 'Proteína',     color: '#ef4444' },
  { key: 'carbs',   label: 'Carboidratos', color: '#f59e0b' },
  { key: 'fat',     label: 'Gordura',      color: '#6366f1' },
  { key: 'fiber',   label: 'Fibra',        color: '#22c55e' },
];

const VITAMINS = [
  { key: 'vitaminA',   label: 'A',   altName: 'Retinol',         color: '#ef4444' },
  { key: 'vitaminB1',  label: 'B1',  altName: 'Tiamina',         color: '#94a3b8' },
  { key: 'vitaminB2',  label: 'B2',  altName: 'Riboflavina',     color: '#f59e0b' },
  { key: 'vitaminB3',  label: 'B3',  altName: 'Niacina',         color: '#eab308' },
  { key: 'vitaminB5',  label: 'B5',  altName: 'Ác. Pantotênico', color: '#ec4899' },
  { key: 'vitaminB6',  label: 'B6',  altName: 'Piridoxina',      color: '#84cc16' },
  { key: 'vitaminB7',  label: 'B7',  altName: 'Biotina',         color: '#34d399' },
  { key: 'vitaminB8',  label: 'B8',  altName: 'Colina',          color: '#a3e635' },
  { key: 'vitaminB9',  label: 'B9',  altName: 'Folato',          color: '#8b5cf6' },
  { key: 'vitaminB12', label: 'B12', altName: 'Cobalamina',      color: '#22c55e' },
  { key: 'vitaminC',   label: 'C',   altName: 'Ác. Ascórbico',   color: '#f97316' },
  { key: 'vitaminD',   label: 'D',   altName: 'Calciferol',      color: '#06b6d4' },
  { key: 'vitaminE',   label: 'E',   altName: 'Tocoferol',       color: '#3b82f6' },
  { key: 'vitaminK',   label: 'K',   altName: 'Filoquinona',     color: '#6366f1' },
];

/** `altName` é o nome químico; `fullLabel` junta os dois para tooltips. */
export const VITAMIN_KEYS = VITAMINS.map(v => ({ ...v, fullLabel: `Vitamina ${v.label} (${v.altName})` }));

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
