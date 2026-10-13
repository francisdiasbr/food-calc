import { Nutrient } from '../types';
import { NUTRIENT_DEFS, NutrientDef } from '../nutrientDefs';

/** Ordem canônica de exibição dos nutrientes, derivada de NUTRIENT_DEFS. */
export const NUTRIENT_ORDER = new Map(NUTRIENT_DEFS.map((d, i) => [d.key, i]));

/** Macros exibidos em negrito nas tabelas nutricionais. */
export const BOLD_KEYS = new Set(['carbs', 'fat', 'protein', 'sodium']);
/** Sub-itens exibidos indentados sob o macro correspondente. */
export const INDENT_KEYS = new Set(['addedSugar', 'fiber', 'folateFood', 'folicAcid', 'monoFat', 'netCarbs', 'omega3', 'polyFat', 'saturatedFat', 'sugar', 'sugarAlcohol', 'transFat']);
/** Nutrientes a limitar: ficam vermelhos quando o %VD passa de 30%. */
export const RED_KEYS = new Set(['addedSugar', 'fat', 'saturatedFat', 'sugar', 'transFat']);
/** Vitaminas ficam verdes a partir de 20% do VD (demais nutrientes, 30%). */
export const VITAMIN_KEYS = new Set(['folateFood', 'folicAcid', 'vitaminA', 'vitaminB1', 'vitaminB12', 'vitaminB2', 'vitaminB3', 'vitaminB5', 'vitaminB6', 'vitaminB7', 'vitaminB8', 'vitaminB9', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK']);

export const formatNutrientValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

export const findNutrient = (nutrients: Nutrient[] | undefined, key: string): Nutrient | undefined =>
  nutrients?.find(n => n.key === key);

/** Valor de um nutriente pela chave; 0 quando ausente */
export const nutrientValue = (nutrients: Nutrient[] | undefined, key: string): number =>
  findNutrient(nutrients, key)?.value ?? 0;

/** %VD inteiro; 0 quando não há VD definido ou o valor não é positivo */
export const percentOfDv = (value: number, dv: number): number =>
  dv > 0 && value > 0 ? Math.round((value / dv) * 100) : 0;

/** Monta um Nutrient a partir da definição padrão (VD da FDA, sem o perfil) */
export const nutrientFromDef = (def: NutrientDef, value: number): Nutrient => ({
  dv: def.dv,
  key: def.key,
  label: def.label,
  percent: percentOfDv(value, def.dv),
  unit: def.unit,
  value,
});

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
      const value = existing ? parseFloat((existing.value + n.value).toFixed(2)) : n.value;
      map.set(n.key, { ...(existing ?? n), dv, percent: percentOfDv(value, dv), value });
    }
  }
  return Array.from(map.values());
}

/** Renormaliza dv e percentual pelo perfil atual (os salvos carregam o dv da época). */
export function withCurrentDv(nutrients: Nutrient[], dvMap: Record<string, number>): Nutrient[] {
  return nutrients.map(n => {
    const dv = dvMap[n.key] ?? 0;
    return { ...n, dv, percent: percentOfDv(n.value, dv) };
  });
}
