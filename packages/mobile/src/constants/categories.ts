export interface CategoryColors {
  bg: string;
  text: string;
  accent: string;
}

const CATEGORY_COLORS: Record<string, CategoryColors> = {
  Frutas: { bg: '#fef9c3', text: '#854d0e', accent: '#eab308' },
  Verduras: { bg: '#dcfce7', text: '#166534', accent: '#22c55e' },
  Legumes: { bg: '#d1fae5', text: '#065f46', accent: '#10b981' },
  Proteínas: { bg: '#fee2e2', text: '#991b1b', accent: '#ef4444' },
  Carboidratos: { bg: '#fef3c7', text: '#92400e', accent: '#f59e0b' },
  Laticínios: { bg: '#ede9fe', text: '#4c1d95', accent: '#8b5cf6' },
  Gorduras: { bg: '#fce7f3', text: '#831843', accent: '#ec4899' },
  Bebidas: { bg: '#dbeafe', text: '#1e3a8a', accent: '#3b82f6' },
  Doces: { bg: '#fce7f3', text: '#9d174d', accent: '#db2777' },
  'Grãos e Cereais': { bg: '#ffedd5', text: '#7c2d12', accent: '#f97316' },
  Temperos: { bg: '#f0fdf4', text: '#14532d', accent: '#16a34a' },
  'Industrializados': { bg: '#f1f5f9', text: '#334155', accent: '#64748b' },
  Receitas: { bg: '#f0f9ff', text: '#0c4a6e', accent: '#0ea5e9' },
  Refeições: { bg: '#faf5ff', text: '#4a044e', accent: '#a21caf' },
  Outros: { bg: '#f8fafc', text: '#475569', accent: '#94a3b8' },
};

const DEFAULT_COLORS: CategoryColors = { bg: '#f8fafc', text: '#475569', accent: '#94a3b8' };

export function getCategoryColors(category: string): CategoryColors {
  return CATEGORY_COLORS[category] ?? DEFAULT_COLORS;
}

export const CATEGORY_ORDER = [
  'Frutas',
  'Verduras',
  'Legumes',
  'Proteínas',
  'Carboidratos',
  'Laticínios',
  'Gorduras',
  'Bebidas',
  'Doces',
  'Grãos e Cereais',
  'Temperos',
  'Industrializados',
  'Receitas',
  'Refeições',
  'Outros',
];
