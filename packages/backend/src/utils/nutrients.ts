import type { Nutrient } from '../models/shared.js';

export function scaleNutrients(base: Nutrient[], scale: number): Nutrient[] {
  return base.map(n => {
    const value = parseFloat((n.value * scale).toFixed(2));
    const percent = n.dv > 0 ? Math.round((value / n.dv) * 100) : 0;
    return { ...n, value, percent };
  });
}

export function sumNutrients(all: Nutrient[][]): Nutrient[] {
  const map = new Map<string, Nutrient>();
  for (const nutrients of all) {
    for (const n of nutrients) {
      const existing = map.get(n.key);
      if (existing) {
        const value = parseFloat((existing.value + n.value).toFixed(2));
        const percent = n.dv > 0 ? Math.round((value / n.dv) * 100) : 0;
        map.set(n.key, { ...existing, value, percent });
      } else {
        map.set(n.key, { ...n });
      }
    }
  }
  return Array.from(map.values());
}
