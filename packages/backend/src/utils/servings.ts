import { DailyMeal } from '../models/DailyMeal.js';

export type Nutrient = { key: string; label: string; value: number; unit: string; dv: number; percent: number };

export function scaleNutrients(base: Nutrient[], scale: number): Nutrient[] {
  return base.map(n => {
    const value = parseFloat((n.value * scale).toFixed(2));
    const percent = n.dv > 0 ? Math.round((value / n.dv) * 100) : 0;
    return { ...n, value, percent };
  });
}

// Porções de uma entrada de receita no diário: "1 porção", "2 porções", "0,5".
// Qualquer outro formato (ex.: o legado "7 ingredientes") conta como 1 porção.
export function parseServings(quantity: string): number {
  const m = quantity.trim().replace(',', '.').match(/^(\d+(?:\.\d+)?)\s*(?:por[cç][aãoõ]+e?s?)?$/i);
  const n = m ? parseFloat(m[1]) : 1;
  return n > 0 ? n : 1;
}

// Regrava as entradas do diário de uma receita, escalando a porção pela quantidade de cada uma.
// Filtra por `source: 'receita'` porque existem alimentos homônimos.
export async function propagateRecipeToDiary(recipeName: string, perServing: Nutrient[]): Promise<number> {
  const entries = await DailyMeal.find({ food: recipeName, source: 'receita' }).select('quantity').lean();
  if (entries.length === 0) return 0;
  await DailyMeal.bulkWrite(entries.map(e => ({
    updateOne: {
      filter: { _id: e._id },
      update: { $set: { nutrients: scaleNutrients(perServing, parseServings(e.quantity)) } },
    },
  })));
  return entries.length;
}
