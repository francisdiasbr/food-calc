// Séries dos gráficos de macros, vitaminas e minerais (Home, Planner e Histórico).
export const MACRO_KEYS = [
  { color: '#ef4444', key: 'protein', label: 'Proteína' },
  { color: '#f59e0b', key: 'carbs',   label: 'Carboidratos' },
  { color: '#6366f1', key: 'fat',     label: 'Gordura' },
  { color: '#22c55e', key: 'fiber',   label: 'Fibra' },
];

const VITAMINS = [
  { altName: 'Retinol',         color: '#ef4444', key: 'vitaminA', label: 'A' },
  { altName: 'Tiamina',         color: '#94a3b8', key: 'vitaminB1', label: 'B1' },
  { altName: 'Riboflavina',     color: '#f59e0b', key: 'vitaminB2', label: 'B2' },
  { altName: 'Niacina',         color: '#eab308', key: 'vitaminB3', label: 'B3' },
  { altName: 'Ác. Pantotênico', color: '#ec4899', key: 'vitaminB5', label: 'B5' },
  { altName: 'Piridoxina',      color: '#84cc16', key: 'vitaminB6', label: 'B6' },
  { altName: 'Biotina',         color: '#34d399', key: 'vitaminB7', label: 'B7' },
  { altName: 'Colina',          color: '#a3e635', key: 'vitaminB8', label: 'B8' },
  { altName: 'Folato',          color: '#8b5cf6', key: 'vitaminB9', label: 'B9' },
  { altName: 'Cobalamina',      color: '#22c55e', key: 'vitaminB12', label: 'B12' },
  { altName: 'Ác. Ascórbico',   color: '#f97316', key: 'vitaminC', label: 'C' },
  { altName: 'Calciferol',      color: '#06b6d4', key: 'vitaminD', label: 'D' },
  { altName: 'Tocoferol',       color: '#3b82f6', key: 'vitaminE', label: 'E' },
  { altName: 'Filoquinona',     color: '#6366f1', key: 'vitaminK', label: 'K' },
];

/** `altName` é o nome químico; `fullLabel` junta os dois para tooltips. */
export const VITAMIN_KEYS = VITAMINS.map(v => ({ ...v, fullLabel: `Vitamina ${v.label} (${v.altName})` }));

export const MINERAL_KEYS = [
  { color: '#94a3b8', key: 'sodium',     label: 'Sódio' },
  { color: '#3b82f6', key: 'calcium',    label: 'Cálcio' },
  { color: '#ef4444', key: 'iron',       label: 'Ferro' },
  { color: '#8b5cf6', key: 'magnesium',  label: 'Magnésio' },
  { color: '#f59e0b', key: 'phosphorus', label: 'Fósforo' },
  { color: '#22c55e', key: 'potassium',  label: 'Potássio' },
  { color: '#ec4899', key: 'zinc',       label: 'Zinco' },
  { color: '#92400e', key: 'copper',     label: 'Cobre' },
  { color: '#166534', key: 'manganese',  label: 'Manganês' },
  { color: '#6366f1', key: 'selenium',   label: 'Selênio' },
];
