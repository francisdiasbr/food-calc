import { Nutrient } from '../types';
import { NUTRIENT_DEFS } from '../nutrientDefs';

/** Ordem canônica de exibição dos nutrientes, derivada de NUTRIENT_DEFS. */
export const NUTRIENT_ORDER = new Map(NUTRIENT_DEFS.map((d, i) => [d.key, i]));

/** Macros exibidos em negrito nas tabelas nutricionais. */
export const BOLD_KEYS = new Set(['protein', 'carbs', 'fat', 'sodium']);
/** Sub-itens exibidos indentados sob o macro correspondente. */
export const INDENT_KEYS = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'omega3', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);
/** Nutrientes a limitar: ficam vermelhos quando o %VD passa de 30%. */
export const RED_KEYS = new Set(['fat', 'saturatedFat', 'transFat', 'sugar', 'addedSugar']);
/** Vitaminas ficam verdes a partir de 20% do VD (demais nutrientes, 30%). */
export const VITAMIN_KEYS = new Set(['vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB5', 'vitaminB6', 'vitaminB7', 'vitaminB8', 'vitaminB9', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'folateFood', 'folicAcid']);

export const formatNutrientValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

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

export function getNutrient(result: { nutrients?: Nutrient[] }, key: string): Nutrient | undefined {
  return result.nutrients?.find(n => n.key === key);
}

/** Renormaliza dv e percentual pelo perfil atual (os salvos carregam o dv da época). */
export function withCurrentDv(nutrients: Nutrient[], dvMap: Record<string, number>): Nutrient[] {
  return nutrients.map(n => {
    const dv = dvMap[n.key] ?? 0;
    const percent = dv > 0 && n.value > 0 ? Math.round((n.value / dv) * 100) : 0;
    return { ...n, dv, percent };
  });
}
