export interface NutrientDef {
  dv: number; // 0 = sem DV definido
  key: string;
  label: string;
  unit: string;
}

export interface NutrientSection {
  keys: string[];
  title: string;
}

// Espelho de NUTRIENT_DEFS do backend (utils/nutrients.ts), sem o edamamKey
// A ordem define a ordem de exibição no formulário e na label
export const NUTRIENT_DEFS: NutrientDef[] = [
  // Calorias
  { dv: 2000, key: 'calories', label: 'Calorias', unit: 'kcal' },
  // Resumo principal
  { dv: 0, key: 'water', label: 'Água', unit: 'g' },
  { dv: 50, key: 'protein', label: 'Proteína', unit: 'g' },
  // Carboidratos + sub-itens
  { dv: 300, key: 'carbs', label: 'Carboidratos', unit: 'g' },
  { dv: 0, key: 'netCarbs', label: 'Carboidratos Líquidos', unit: 'g' },
  { dv: 25, key: 'fiber', label: 'Fibra Alimentar', unit: 'g' },
  { dv: 50, key: 'sugar', label: 'Açúcares', unit: 'g' },
  { dv: 50, key: 'addedSugar', label: 'Açúcar Adicionado', unit: 'g' },
  { dv: 0, key: 'sugarAlcohol', label: 'Álcool de Açúcar', unit: 'g' },
  // Gorduras + sub-itens
  { dv: 65, key: 'fat', label: 'Gordura Total', unit: 'g' },
  { dv: 20, key: 'saturatedFat', label: 'Gordura Saturada', unit: 'g' },
  { dv: 0, key: 'transFat', label: 'Gordura Trans', unit: 'g' },
  { dv: 0, key: 'monoFat', label: 'Gordura Monoinsaturada', unit: 'g' },
  { dv: 0, key: 'polyFat', label: 'Gordura Poli-insaturada', unit: 'g' },
  { dv: 1, key: 'omega3', label: 'Ômega-3', unit: 'g' },
  { dv: 300, key: 'cholesterol', label: 'Colesterol', unit: 'mg' },
  // Sódio
  { dv: 2300, key: 'sodium', label: 'Sódio', unit: 'mg' },
  // Vitaminas
  { dv: 900, key: 'vitaminA', label: 'Vitamina A (Retinol)', unit: 'mcg' },
  { dv: 1.2, key: 'vitaminB1', label: 'Vitamina B1 (Tiamina)', unit: 'mg' },
  { dv: 1.3, key: 'vitaminB2', label: 'Vitamina B2 (Riboflavina)', unit: 'mg' },
  { dv: 16, key: 'vitaminB3', label: 'Vitamina B3 (Niacina)', unit: 'mg' },
  { dv: 5, key: 'vitaminB5', label: 'Vitamina B5 (Ác. Pantotênico)', unit: 'mg' },
  { dv: 1.7, key: 'vitaminB6', label: 'Vitamina B6 (Piridoxina)', unit: 'mg' },
  { dv: 30, key: 'vitaminB7', label: 'Vitamina B7 (Biotina)', unit: 'mcg' },
  { dv: 550, key: 'vitaminB8', label: 'Vitamina B8 (Colina)', unit: 'mg' },
  { dv: 2.4, key: 'vitaminB12', label: 'Vitamina B12 (Cobalamina)', unit: 'mcg' },
  { dv: 90, key: 'vitaminC', label: 'Vitamina C (Ác. Ascórbico)', unit: 'mg' },
  { dv: 600, key: 'vitaminD', label: 'Vitamina D (Calciferol)', unit: 'UI' },
  { dv: 15, key: 'vitaminE', label: 'Vitamina E (Tocoferol)', unit: 'mg' },
  { dv: 120, key: 'vitaminK', label: 'Vitamina K (Filoquinona)', unit: 'mcg' },
  { dv: 400, key: 'vitaminB9', label: 'Folato', unit: 'mcg' },
  { dv: 0, key: 'folateFood', label: 'Folato (Alimentos)', unit: 'mcg' },
  { dv: 0, key: 'folicAcid', label: 'Ácido Fólico', unit: 'mcg' },
  // Minerais
  { dv: 1000, key: 'calcium', label: 'Cálcio', unit: 'mg' },
  { dv: 18, key: 'iron', label: 'Ferro', unit: 'mg' },
  { dv: 400, key: 'magnesium', label: 'Magnésio', unit: 'mg' },
  { dv: 1250, key: 'phosphorus', label: 'Fósforo', unit: 'mg' },
  { dv: 3500, key: 'potassium', label: 'Potássio', unit: 'mg' },
  { dv: 11, key: 'zinc', label: 'Zinco', unit: 'mg' },
  { dv: 0.9, key: 'copper', label: 'Cobre', unit: 'mg' },
  { dv: 2.3, key: 'manganese', label: 'Manganês', unit: 'mg' },
  { dv: 55, key: 'selenium', label: 'Selênio', unit: 'mcg' },
];

// Lookup rápido: key → definição
export const NUTRIENT_DEF_BY_KEY = new Map(NUTRIENT_DEFS.map(d => [d.key, d]));

// Agrupamentos para o formulário
export const NUTRIENT_SECTIONS: NutrientSection[] = [
  {
    keys: ['calories', 'water', 'protein', 'carbs', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'fat', 'saturatedFat', 'transFat', 'monoFat', 'polyFat', 'omega3', 'cholesterol', 'sodium'],
    title: 'Macronutrientes',
  },
  {
    keys: ['vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB5', 'vitaminB6', 'vitaminB7', 'vitaminB8', 'vitaminB9', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'folateFood', 'folicAcid'],
    title: 'Vitaminas',
  },
  {
    keys: ['calcium', 'iron', 'magnesium', 'phosphorus', 'potassium', 'zinc', 'copper', 'manganese', 'selenium'],
    title: 'Minerais',
  },
];
