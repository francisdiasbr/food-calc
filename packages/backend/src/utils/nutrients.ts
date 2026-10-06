import type { Nutrient } from '../models/shared.js';

interface NutrientDef {
  key: string;
  edamamKey: string;
  label: string;
  unit: string;
  dv: number; // 0 = sem DV definido
}

// Definição unificada de todos os nutrientes
// A ordem deste array define a ordem de exibição
export const NUTRIENT_DEFS: NutrientDef[] = [
  // Calorias
  { key: 'calories', edamamKey: 'ENERC_KCAL', label: 'Calorias', unit: 'kcal', dv: 2000 },
  // Resumo principal
  { key: 'water', edamamKey: 'WATER', label: 'Água', unit: 'g', dv: 0 },
  { key: 'protein', edamamKey: 'PROCNT', label: 'Proteína', unit: 'g', dv: 50 },
  // Carboidratos + sub-itens
  { key: 'carbs', edamamKey: 'CHOCDF', label: 'Carboidratos', unit: 'g', dv: 300 },
  { key: 'netCarbs', edamamKey: 'CHOCDF.net', label: 'Carboidratos Líquidos', unit: 'g', dv: 0 },
  { key: 'fiber', edamamKey: 'FIBTG', label: 'Fibra Alimentar', unit: 'g', dv: 25 },
  { key: 'sugar', edamamKey: 'SUGAR', label: 'Açúcares', unit: 'g', dv: 50 },
  { key: 'addedSugar', edamamKey: 'SUGAR.added', label: 'Açúcar Adicionado', unit: 'g', dv: 50 },
  { key: 'sugarAlcohol', edamamKey: 'Sugar.alcohol', label: 'Álcool de Açúcar', unit: 'g', dv: 0 },
  // Gorduras + sub-itens
  { key: 'fat', edamamKey: 'FAT', label: 'Gordura Total', unit: 'g', dv: 65 },
  { key: 'saturatedFat', edamamKey: 'FASAT', label: 'Gordura Saturada', unit: 'g', dv: 20 },
  { key: 'transFat', edamamKey: 'FATRN', label: 'Gordura Trans', unit: 'g', dv: 0 },
  { key: 'monoFat', edamamKey: 'FAMS', label: 'Gordura Monoinsaturada', unit: 'g', dv: 0 },
  { key: 'polyFat', edamamKey: 'FAPU', label: 'Gordura Poli-insaturada', unit: 'g', dv: 0 },
  { key: 'omega3', edamamKey: 'ALA', label: 'Ômega-3', unit: 'g', dv: 1 },
  { key: 'cholesterol', edamamKey: 'CHOLE', label: 'Colesterol', unit: 'mg', dv: 300 },
  // Sódio
  { key: 'sodium', edamamKey: 'NA', label: 'Sódio', unit: 'mg', dv: 2300 },
  // Vitaminas
  { key: 'vitaminA', edamamKey: 'VITA_RAE', label: 'Vitamina A (Retinol)', unit: 'mcg', dv: 900 },
  { key: 'vitaminB1', edamamKey: 'THIA', label: 'Vitamina B1 (Tiamina)', unit: 'mg', dv: 1.2 },
  { key: 'vitaminB2', edamamKey: 'RIBF', label: 'Vitamina B2 (Riboflavina)', unit: 'mg', dv: 1.3 },
  { key: 'vitaminB3', edamamKey: 'NIA', label: 'Vitamina B3 (Niacina)', unit: 'mg', dv: 16 },
  { key: 'vitaminB5', edamamKey: 'PANTAC', label: 'Vitamina B5 (Ác. Pantotênico)', unit: 'mg', dv: 5 },
  { key: 'vitaminB6', edamamKey: 'VITB6A', label: 'Vitamina B6 (Piridoxina)', unit: 'mg', dv: 1.7 },
  { key: 'vitaminB7', edamamKey: 'VITB7', label: 'Vitamina B7 (Biotina)', unit: 'mcg', dv: 30 },
  { key: 'vitaminB8', edamamKey: 'CHOLINE_TOT', label: 'Vitamina B8 (Colina)', unit: 'mg', dv: 550 },
  { key: 'vitaminB12', edamamKey: 'VITB12', label: 'Vitamina B12 (Cobalamina)', unit: 'mcg', dv: 2.4 },
  { key: 'vitaminC', edamamKey: 'VITC', label: 'Vitamina C (Ác. Ascórbico)', unit: 'mg', dv: 90 },
  { key: 'vitaminD', edamamKey: 'VITD', label: 'Vitamina D (Calciferol)', unit: 'UI', dv: 600 },
  { key: 'vitaminE', edamamKey: 'TOCPHA', label: 'Vitamina E (Tocoferol)', unit: 'mg', dv: 15 },
  { key: 'vitaminK', edamamKey: 'VITK1', label: 'Vitamina K (Filoquinona)', unit: 'mcg', dv: 120 },
  { key: 'vitaminB9', edamamKey: 'FOLDFE', label: 'Folato', unit: 'mcg', dv: 400 },
  { key: 'folateFood', edamamKey: 'FOLFD', label: 'Folato (Alimentos)', unit: 'mcg', dv: 0 },
  { key: 'folicAcid', edamamKey: 'FOLAC', label: 'Ácido Fólico', unit: 'mcg', dv: 0 },
  // Minerais
  { key: 'calcium', edamamKey: 'CA', label: 'Cálcio', unit: 'mg', dv: 1000 },
  { key: 'iron', edamamKey: 'FE', label: 'Ferro', unit: 'mg', dv: 18 },
  { key: 'magnesium', edamamKey: 'MG', label: 'Magnésio', unit: 'mg', dv: 400 },
  { key: 'phosphorus', edamamKey: 'P', label: 'Fósforo', unit: 'mg', dv: 1250 },
  { key: 'potassium', edamamKey: 'K', label: 'Potássio', unit: 'mg', dv: 3500 },
  { key: 'zinc', edamamKey: 'ZN', label: 'Zinco', unit: 'mg', dv: 11 },
  { key: 'copper', edamamKey: 'CU', label: 'Cobre', unit: 'mg', dv: 0.9 },
  { key: 'manganese', edamamKey: 'MN', label: 'Manganês', unit: 'mg', dv: 2.3 },
  { key: 'selenium', edamamKey: 'SE', label: 'Selênio', unit: 'mcg', dv: 55 },
];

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
