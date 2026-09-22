/**
 * Escala de adequação de micronutrientes (% do valor diário).
 * Fonte única para os anéis da Home e para as barras e legendas do histórico.
 */

/** A partir daqui o nutriente conta como adequado */
export const ADEQUATE_PERCENT = 75;

/** Abaixo daqui o nutriente conta como deficiente */
export const DEFICIENT_PERCENT = 50;

const DEFICIENT = '#ef4444';
const INSUFFICIENT = '#f59e0b';
const ADEQUATE = '#22c55e';

export const ADEQUACY_LEVELS = [
  { color: DEFICIENT,    label: `< ${DEFICIENT_PERCENT}% — Deficiente` },
  { color: INSUFFICIENT, label: `${DEFICIENT_PERCENT}–${ADEQUATE_PERCENT - 1}% — Insuficiente` },
  { color: ADEQUATE,     label: `≥ ${ADEQUATE_PERCENT}% — Adequado` },
];

export function getAdequacyColor(percent: number): string {
  if (percent < DEFICIENT_PERCENT) return DEFICIENT;
  if (percent < ADEQUATE_PERCENT) return INSUFFICIENT;
  return ADEQUATE;
}

/** Trilho do anel: tom claro da mesma cor, para o estado ler no anel inteiro */
export function getAdequacyTrack(percent: number): string {
  if (percent < DEFICIENT_PERCENT) return '#fee2e2';
  if (percent < ADEQUATE_PERCENT) return '#fef3c7';
  return '#dcfce7';
}

export function isAdequate(percent: number): boolean {
  return percent >= ADEQUATE_PERCENT;
}
