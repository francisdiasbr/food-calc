export const SUMMARY_DAYS = 3;

export const RANGE_PRESETS = [
  { days: 3,  label: '3 dias' },
  { days: 7,  label: '7 dias' },
  { days: 30, label: '30 dias' },
  { days: 90, label: '90 dias' },
];

export const MACRO_KEYS = [
  { key: 'protein', label: 'Proteína',     color: '#ef4444' },
  { key: 'carbs',   label: 'Carboidratos', color: '#f59e0b' },
  { key: 'fat',     label: 'Gordura',      color: '#6366f1' },
  { key: 'fiber',   label: 'Fibra',        color: '#22c55e' },
];

export const CALORIES_COLOR = '#64748b';

export const ADEQUACY_LEVELS = [
  { color: '#ef4444', label: '< 50% — Deficiente' },
  { color: '#f59e0b', label: '50–99% — Insuficiente' },
  { color: '#22c55e', label: '≥ 100% — Adequado' },
];

export function getAdequacyColor(percent: number): string {
  if (percent < 50) return '#ef4444';
  if (percent < 100) return '#f59e0b';
  return '#22c55e';
}

// Trilho do anel: tom claro da mesma cor, para o estado ler no anel inteiro
export function getAdequacyTrack(percent: number): string {
  if (percent < 50) return '#fee2e2';
  if (percent < 100) return '#fef3c7';
  return '#dcfce7';
}
