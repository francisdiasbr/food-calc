import type { Nutrient } from '../models/shared.js';

interface NutrientDef {
  dv: number; // 0 = sem DV definido
  edamamKey: string;
  key: string;
  label: string;
  unit: string;
}

// Definição unificada de todos os nutrientes
// A ordem deste array define a ordem de exibição
export const NUTRIENT_DEFS: NutrientDef[] = [
  // Calorias
  { dv: 2000, edamamKey: 'ENERC_KCAL', key: 'calories', label: 'Calorias', unit: 'kcal' },
  // Resumo principal
  { dv: 0, edamamKey: 'WATER', key: 'water', label: 'Água', unit: 'g' },
  { dv: 50, edamamKey: 'PROCNT', key: 'protein', label: 'Proteína', unit: 'g' },
  // Carboidratos + sub-itens
  { dv: 300, edamamKey: 'CHOCDF', key: 'carbs', label: 'Carboidratos', unit: 'g' },
  { dv: 0, edamamKey: 'CHOCDF.net', key: 'netCarbs', label: 'Carboidratos Líquidos', unit: 'g' },
  { dv: 25, edamamKey: 'FIBTG', key: 'fiber', label: 'Fibra Alimentar', unit: 'g' },
  { dv: 50, edamamKey: 'SUGAR', key: 'sugar', label: 'Açúcares', unit: 'g' },
  { dv: 50, edamamKey: 'SUGAR.added', key: 'addedSugar', label: 'Açúcar Adicionado', unit: 'g' },
  { dv: 0, edamamKey: 'Sugar.alcohol', key: 'sugarAlcohol', label: 'Álcool de Açúcar', unit: 'g' },
  // Gorduras + sub-itens
  { dv: 65, edamamKey: 'FAT', key: 'fat', label: 'Gordura Total', unit: 'g' },
  { dv: 20, edamamKey: 'FASAT', key: 'saturatedFat', label: 'Gordura Saturada', unit: 'g' },
  { dv: 0, edamamKey: 'FATRN', key: 'transFat', label: 'Gordura Trans', unit: 'g' },
  { dv: 0, edamamKey: 'FAMS', key: 'monoFat', label: 'Gordura Monoinsaturada', unit: 'g' },
  { dv: 0, edamamKey: 'FAPU', key: 'polyFat', label: 'Gordura Poli-insaturada', unit: 'g' },
  { dv: 1, edamamKey: 'ALA', key: 'omega3', label: 'Ômega-3', unit: 'g' },
  { dv: 300, edamamKey: 'CHOLE', key: 'cholesterol', label: 'Colesterol', unit: 'mg' },
  // Sódio
  { dv: 2300, edamamKey: 'NA', key: 'sodium', label: 'Sódio', unit: 'mg' },
  // Vitaminas
  { dv: 900, edamamKey: 'VITA_RAE', key: 'vitaminA', label: 'Vitamina A (Retinol)', unit: 'mcg' },
  { dv: 1.2, edamamKey: 'THIA', key: 'vitaminB1', label: 'Vitamina B1 (Tiamina)', unit: 'mg' },
  { dv: 1.3, edamamKey: 'RIBF', key: 'vitaminB2', label: 'Vitamina B2 (Riboflavina)', unit: 'mg' },
  { dv: 16, edamamKey: 'NIA', key: 'vitaminB3', label: 'Vitamina B3 (Niacina)', unit: 'mg' },
  { dv: 5, edamamKey: 'PANTAC', key: 'vitaminB5', label: 'Vitamina B5 (Ác. Pantotênico)', unit: 'mg' },
  { dv: 1.7, edamamKey: 'VITB6A', key: 'vitaminB6', label: 'Vitamina B6 (Piridoxina)', unit: 'mg' },
  { dv: 30, edamamKey: 'VITB7', key: 'vitaminB7', label: 'Vitamina B7 (Biotina)', unit: 'mcg' },
  { dv: 550, edamamKey: 'CHOLINE_TOT', key: 'vitaminB8', label: 'Vitamina B8 (Colina)', unit: 'mg' },
  { dv: 2.4, edamamKey: 'VITB12', key: 'vitaminB12', label: 'Vitamina B12 (Cobalamina)', unit: 'mcg' },
  { dv: 90, edamamKey: 'VITC', key: 'vitaminC', label: 'Vitamina C (Ác. Ascórbico)', unit: 'mg' },
  { dv: 600, edamamKey: 'VITD', key: 'vitaminD', label: 'Vitamina D (Calciferol)', unit: 'UI' },
  { dv: 15, edamamKey: 'TOCPHA', key: 'vitaminE', label: 'Vitamina E (Tocoferol)', unit: 'mg' },
  { dv: 120, edamamKey: 'VITK1', key: 'vitaminK', label: 'Vitamina K (Filoquinona)', unit: 'mcg' },
  { dv: 400, edamamKey: 'FOLDFE', key: 'vitaminB9', label: 'Folato', unit: 'mcg' },
  { dv: 0, edamamKey: 'FOLFD', key: 'folateFood', label: 'Folato (Alimentos)', unit: 'mcg' },
  { dv: 0, edamamKey: 'FOLAC', key: 'folicAcid', label: 'Ácido Fólico', unit: 'mcg' },
  // Minerais
  { dv: 1000, edamamKey: 'CA', key: 'calcium', label: 'Cálcio', unit: 'mg' },
  { dv: 18, edamamKey: 'FE', key: 'iron', label: 'Ferro', unit: 'mg' },
  { dv: 400, edamamKey: 'MG', key: 'magnesium', label: 'Magnésio', unit: 'mg' },
  { dv: 1250, edamamKey: 'P', key: 'phosphorus', label: 'Fósforo', unit: 'mg' },
  { dv: 3500, edamamKey: 'K', key: 'potassium', label: 'Potássio', unit: 'mg' },
  { dv: 11, edamamKey: 'ZN', key: 'zinc', label: 'Zinco', unit: 'mg' },
  { dv: 0.9, edamamKey: 'CU', key: 'copper', label: 'Cobre', unit: 'mg' },
  { dv: 2.3, edamamKey: 'MN', key: 'manganese', label: 'Manganês', unit: 'mg' },
  { dv: 55, edamamKey: 'SE', key: 'selenium', label: 'Selênio', unit: 'mcg' },
];

export const findNutrient = (nutrients: Nutrient[], key: string): Nutrient | undefined =>
  nutrients.find(n => n.key === key);

// Valor de um nutriente pela chave; 0 quando ausente
export const nutrientValue = (nutrients: Nutrient[], key: string): number =>
  findNutrient(nutrients, key)?.value ?? 0;

// Arredonda pela magnitude: 1 casa acima de 100, 2 acima de 1, senão 4 (micros em mcg/mg)
export function roundByMagnitude(v: number): number {
  const abs = Math.abs(v);
  return parseFloat(v.toFixed(abs >= 100 ? 1 : abs >= 1 ? 2 : 4));
}

// %DV inteiro; 0 quando o nutriente não tem DV definido
export const percentOfDv = (value: number, dv: number): number =>
  dv > 0 ? Math.round((value / dv) * 100) : 0;

export function scaleNutrients(base: Nutrient[], scale: number): Nutrient[] {
  return base.map(n => {
    const value = parseFloat((n.value * scale).toFixed(2));
    return { ...n, percent: percentOfDv(value, n.dv), value };
  });
}

export function sumNutrients(all: Nutrient[][]): Nutrient[] {
  const map = new Map<string, Nutrient>();
  for (const nutrients of all) {
    for (const n of nutrients) {
      const existing = map.get(n.key);
      if (existing) {
        const value = parseFloat((existing.value + n.value).toFixed(2));
        map.set(n.key, { ...existing, percent: percentOfDv(value, n.dv), value });
      } else {
        map.set(n.key, { ...n });
      }
    }
  }
  return Array.from(map.values());
}
