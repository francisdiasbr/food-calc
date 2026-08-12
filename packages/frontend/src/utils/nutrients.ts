import { Nutrient } from '../types';

/**
 * Soma listas de nutrientes por chave, renormalizando o percentual pelo dv atual
 * do perfil. Usado ao totalizar ingredientes de receitas, refeições e do diário.
 */
export function sumNutrients(allNutrients: Nutrient[][], dvMap: Record<string, number>): Nutrient[] {
  const map = new Map<string, Nutrient>();
  for (const nutrients of allNutrients) {
    for (const n of nutrients) {
      const existing = map.get(n.key);
      const dv = dvMap[n.key] ?? 0;
      if (existing) {
        const value = parseFloat((existing.value + n.value).toFixed(2));
        const percent = dv > 0 ? Math.round((value / dv) * 100) : 0;
        map.set(n.key, { ...existing, value, dv, percent });
      } else {
        const percent = dv > 0 && n.value > 0 ? Math.round((n.value / dv) * 100) : 0;
        map.set(n.key, { ...n, dv, percent });
      }
    }
  }
  return Array.from(map.values());
}
