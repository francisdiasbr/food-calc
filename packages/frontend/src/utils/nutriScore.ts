import { Nutrient } from '../types';

export interface ScoreResult {
  nutriScore: number;
  nutriScoreGrade?: string;
}

export const NUTRI_SCORE_CATEGORIES = new Set([
  'Industrializado', 'Fast Food', 'Doces', 'Bebidas', 'Refinados',
]);

// --- IND (in natura) ---

const IND_KEYS = new Set([
  // Vitaminas (14)
  'vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB5', 'vitaminB6',
  'vitaminB7', 'vitaminB8', 'vitaminB9', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK',
  // Macrominerais (4)
  'calcium', 'phosphorus', 'magnesium', 'potassium',
  // Microminerais (5)
  'iron', 'zinc', 'copper', 'manganese', 'selenium',
  // Fibra (1)
  'fiber',
]);

export function calculateNutriScore(nutrients: Nutrient[]): number {
  const kcal = nutrients.find(n => n.key === 'calories')?.value ?? 0;
  const sumPercent = nutrients
    .filter(n => IND_KEYS.has(n.key) && n.dv > 0)
    .reduce((acc, n) => acc + (n.value / n.dv) * 100, 0);
  if (kcal === 0) return parseFloat(sumPercent.toFixed(1));
  return parseFloat(((sumPercent / kcal) * 100).toFixed(1));
}

// --- Nutri-Score (industrializado) ---

function lookupPoints(value: number, thresholds: number[]): number {
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (value > thresholds[i]) return i + 1;
  }
  return 0;
}

const T_ENERGY  = [80, 160, 240, 320, 400, 480, 560, 640, 720, 800];
const T_SAT_FAT = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const T_SUGAR   = [4.5, 9, 13.5, 18, 22.5, 27, 31, 36, 40, 45];
const T_SODIUM  = [90, 180, 270, 360, 450, 540, 630, 720, 810, 900];
const T_FIBER   = [0.9, 1.9, 2.8, 3.7, 4.7];
const T_PROTEIN = [1.6, 3.2, 4.8, 6.4, 8.0];

export function parseQuantityGrams(quantity: string): number | null {
  const gMatch = quantity.match(/(\d+(?:[.,]\d+)?)\s*g(?:ram[s]?)?\b/i);
  if (gMatch) return parseFloat(gMatch[1].replace(',', '.'));
  const mlMatch = quantity.match(/(\d+(?:[.,]\d+)?)\s*ml\b/i);
  if (mlMatch) return parseFloat(mlMatch[1].replace(',', '.'));
  const kgMatch = quantity.match(/(\d+(?:[.,]\d+)?)\s*kg\b/i);
  if (kgMatch) return parseFloat(kgMatch[1].replace(',', '.')) * 1000;
  return null;
}

function getVal(nutrients: Nutrient[], key: string, factor: number): number {
  const v = nutrients.find(n => n.key === key)?.value ?? 0;
  return v * factor;
}

export function calculateNutriScoreIndustrializado(
  nutrients: Nutrient[],
  quantityG: number | null,
): ScoreResult {
  const factor = quantityG && quantityG > 0 ? 100 / quantityG : 1;

  const energy  = getVal(nutrients, 'calories',     factor);
  const satFat  = getVal(nutrients, 'saturatedFat', factor);
  const sugar   = getVal(nutrients, 'sugar',        factor);
  const sodium  = getVal(nutrients, 'sodium',       factor);
  const fiber   = getVal(nutrients, 'fiber',        factor);
  const protein = getVal(nutrients, 'protein',      factor);

  const N =
    lookupPoints(energy,  T_ENERGY)  +
    lookupPoints(satFat,  T_SAT_FAT) +
    lookupPoints(sugar,   T_SUGAR)   +
    lookupPoints(sodium,  T_SODIUM);

  const fvPoints   = 0;
  const fiberPts   = lookupPoints(fiber,   T_FIBER);
  const proteinPts = lookupPoints(protein, T_PROTEIN);

  const P = N >= 11 && fvPoints < 5
    ? fvPoints + fiberPts
    : fvPoints + fiberPts + proteinPts;

  const score = N - P;

  const grade =
    score <= -1 ? 'A' :
    score <= 2  ? 'B' :
    score <= 10 ? 'C' :
    score <= 18 ? 'D' : 'E';

  return { nutriScore: score, nutriScoreGrade: grade };
}

// --- Unified entry point ---

export function calculateScore(
  nutrients: Nutrient[],
  category?: string,
  quantity?: string,
): ScoreResult {
  if (category && NUTRI_SCORE_CATEGORIES.has(category)) {
    const quantityG = parseQuantityGrams(quantity ?? '');
    return calculateNutriScoreIndustrializado(nutrients, quantityG);
  }
  return { nutriScore: calculateNutriScore(nutrients) };
}
