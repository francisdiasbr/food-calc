/**
 * Escala de adequação de micronutrientes (% do valor diário).
 * Fonte única para os anéis da Home e para as barras e legendas do histórico.
 */

/** A partir daqui o nutriente conta como adequado */
export const ADEQUATE_PERCENT = 75;

/** Abaixo daqui o nutriente conta como deficiente */
export const DEFICIENT_PERCENT = 50;

interface AdequacyLevel {
  color: string;
  label: string;
  /** Trilho do anel: tom claro da mesma cor, para o estado ler no anel inteiro */
  track: string;
}

/** Do pior para o melhor: deficiente, insuficiente, adequado */
export const ADEQUACY_LEVELS: AdequacyLevel[] = [
  { color: '#ef4444', label: `< ${DEFICIENT_PERCENT}% — Deficiente`, track: '#fee2e2' },
  { color: '#f59e0b', label: `${DEFICIENT_PERCENT}–${ADEQUATE_PERCENT - 1}% — Insuficiente`, track: '#fef3c7' },
  { color: '#22c55e', label: `≥ ${ADEQUATE_PERCENT}% — Adequado`, track: '#dcfce7' },
];

function levelOf(percent: number): AdequacyLevel {
  if (percent < DEFICIENT_PERCENT) return ADEQUACY_LEVELS[0];
  if (percent < ADEQUATE_PERCENT) return ADEQUACY_LEVELS[1];
  return ADEQUACY_LEVELS[2];
}

export const getAdequacyColor = (percent: number): string => levelOf(percent).color;

export const getAdequacyTrack = (percent: number): string => levelOf(percent).track;

export function isAdequate(percent: number): boolean {
  return percent >= ADEQUATE_PERCENT;
}
