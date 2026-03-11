export interface NutrientDef {
  key: string;
  label: string;
  unit: string;
  dv: number; // 0 = sem DV definido
}

// Espelho da definição do backend (edamamApi.ts NUTRIENT_DEFS)
// A ordem define a ordem de exibição no formulário e na label
export const NUTRIENT_DEFS: NutrientDef[] = [
  // Calorias
  { key: 'calories', label: 'Calorias', unit: 'kcal', dv: 2000 },
  // Resumo principal
  { key: 'water', label: 'Água', unit: 'g', dv: 0 },
  { key: 'protein', label: 'Proteína', unit: 'g', dv: 50 },
  // Carboidratos + sub-itens
  { key: 'carbs', label: 'Carboidratos', unit: 'g', dv: 300 },
  { key: 'netCarbs', label: 'Carboidratos Líquidos', unit: 'g', dv: 0 },
  { key: 'fiber', label: 'Fibra Alimentar', unit: 'g', dv: 25 },
  { key: 'sugar', label: 'Açúcares', unit: 'g', dv: 50 },
  { key: 'addedSugar', label: 'Açúcar Adicionado', unit: 'g', dv: 50 },
  { key: 'sugarAlcohol', label: 'Álcool de Açúcar', unit: 'g', dv: 0 },
  // Gorduras + sub-itens
  { key: 'fat', label: 'Gordura Total', unit: 'g', dv: 65 },
  { key: 'saturatedFat', label: 'Gordura Saturada', unit: 'g', dv: 20 },
  { key: 'transFat', label: 'Gordura Trans', unit: 'g', dv: 0 },
  { key: 'monoFat', label: 'Gordura Monoinsaturada', unit: 'g', dv: 0 },
  { key: 'polyFat', label: 'Gordura Poli-insaturada', unit: 'g', dv: 0 },
  { key: 'cholesterol', label: 'Colesterol', unit: 'mg', dv: 300 },
  // Sódio
  { key: 'sodium', label: 'Sódio', unit: 'mg', dv: 2300 },
  // Vitaminas
  { key: 'vitaminA', label: 'Vitamina A', unit: 'mcg', dv: 900 },
  { key: 'vitaminB1', label: 'Vitamina B1 (Tiamina)', unit: 'mg', dv: 1.2 },
  { key: 'vitaminB2', label: 'Vitamina B2 (Riboflavina)', unit: 'mg', dv: 1.3 },
  { key: 'vitaminB3', label: 'Vitamina B3 (Niacina)', unit: 'mg', dv: 16 },
  { key: 'vitaminB6', label: 'Vitamina B6', unit: 'mg', dv: 1.7 },
  { key: 'vitaminB12', label: 'Vitamina B12', unit: 'mcg', dv: 2.4 },
  { key: 'vitaminC', label: 'Vitamina C', unit: 'mg', dv: 90 },
  { key: 'vitaminD', label: 'Vitamina D', unit: 'mcg', dv: 20 },
  { key: 'vitaminE', label: 'Vitamina E', unit: 'mg', dv: 15 },
  { key: 'vitaminK', label: 'Vitamina K', unit: 'mcg', dv: 120 },
  { key: 'folate', label: 'Folato', unit: 'mcg', dv: 400 },
  { key: 'folateFood', label: 'Folato (Alimentos)', unit: 'mcg', dv: 0 },
  { key: 'folicAcid', label: 'Ácido Fólico', unit: 'mcg', dv: 0 },
  // Minerais
  { key: 'calcium', label: 'Cálcio', unit: 'mg', dv: 1000 },
  { key: 'iron', label: 'Ferro', unit: 'mg', dv: 18 },
  { key: 'magnesium', label: 'Magnésio', unit: 'mg', dv: 400 },
  { key: 'phosphorus', label: 'Fósforo', unit: 'mg', dv: 1250 },
  { key: 'potassium', label: 'Potássio', unit: 'mg', dv: 3500 },
  { key: 'zinc', label: 'Zinco', unit: 'mg', dv: 11 },
  { key: 'copper', label: 'Cobre', unit: 'mg', dv: 0.9 },
  { key: 'manganese', label: 'Manganês', unit: 'mg', dv: 2.3 },
  { key: 'selenium', label: 'Selênio', unit: 'mcg', dv: 55 },
];

// Agrupamentos para o formulário
export const NUTRIENT_SECTIONS = [
  {
    title: 'Macronutrientes',
    keys: ['calories', 'water', 'protein', 'carbs', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'fat', 'saturatedFat', 'transFat', 'monoFat', 'polyFat', 'cholesterol', 'sodium'],
  },
  {
    title: 'Vitaminas',
    keys: ['vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB6', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'folate', 'folateFood', 'folicAcid'],
  },
  {
    title: 'Minerais',
    keys: ['calcium', 'iron', 'magnesium', 'phosphorus', 'potassium', 'zinc', 'copper', 'manganese', 'selenium'],
  },
];
