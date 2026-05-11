interface Nutrient {
  key: string;
  value: number;
  dv: number;
  percent: number;
}

const SCORE_KEYS = new Set(['vitaminA', 'vitaminC', 'calcium', 'iron', 'magnesium', 'fiber', 'potassium']);

export function calculateNutriScore(nutrients: Nutrient[]): number {
  const kcal = nutrients.find(n => n.key === 'calories')?.value ?? 0;

  const sumPercent = nutrients
    .filter(n => SCORE_KEYS.has(n.key) && n.dv > 0)
    .reduce((acc, n) => acc + (n.value / n.dv) * 100, 0);

  if (kcal === 0) return parseFloat(sumPercent.toFixed(1));
  return parseFloat(((sumPercent / kcal) * 100).toFixed(1));
}
