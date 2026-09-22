import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '../../.env') });

/**
 * Consulta o USDA FoodData Central e devolve os nutrientes já mapeados para as
 * chaves do app, escalados para a quantidade pedida.
 *
 * Uso:
 *   npx tsx src/scripts/usdaFetch.ts search "beef liver braised"
 *   npx tsx src/scripts/usdaFetch.ts show 169452 100
 */

/** nutrient.number do USDA → chave do app */
const USDA_NUM_TO_KEY: Record<string, string> = {
  '208': 'calories', '255': 'water', '203': 'protein', '205': 'carbs',
  '291': 'fiber', '269': 'sugar', '204': 'fat', '606': 'saturatedFat',
  '605': 'transFat', '645': 'monoFat', '646': 'polyFat', '601': 'cholesterol',
  '307': 'sodium', '320': 'vitaminA', '404': 'vitaminB1', '405': 'vitaminB2',
  '406': 'vitaminB3', '410': 'vitaminB5', '415': 'vitaminB6', '418': 'vitaminB12',
  '421': 'vitaminB8', '435': 'vitaminB9', '432': 'folateFood', '431': 'folicAcid',
  '401': 'vitaminC', '324': 'vitaminD', '323': 'vitaminE', '430': 'vitaminK',
  '301': 'calcium', '303': 'iron', '304': 'magnesium', '305': 'phosphorus',
  '306': 'potassium', '309': 'zinc', '312': 'copper', '315': 'manganese',
  '317': 'selenium',
};

/** Ácidos graxos somados em omega3 */
const OMEGA3_NUMS = new Set(['851', '629', '858', '621']);

const KEY = () => process.env.USDA_API_KEY || '';

export async function usdaSearch(query: string, pageSize = 8) {
  const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${KEY()}`
    + `&query=${encodeURIComponent(query)}&dataType=SR%20Legacy,Foundation&pageSize=${pageSize}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`USDA search ${res.status}`);
  const data = await res.json() as { foods: { fdcId: number; description: string }[] };
  return data.foods;
}

export interface UsdaFood {
  fdcId: number;
  description: string;
  /** chave do app → valor já escalado para `grams` */
  nutrients: Record<string, number>;
}

export async function usdaFood(fdcId: number, grams: number): Promise<UsdaFood> {
  const res = await fetch(`https://api.nal.usda.gov/fdc/v1/food/${fdcId}?api_key=${KEY()}`);
  if (!res.ok) throw new Error(`USDA food ${fdcId}: ${res.status}`);
  const data = await res.json() as {
    description: string;
    foodNutrients: { nutrient: { number: string; unitName: string }; amount?: number }[];
  };

  const factor = grams / 100; // USDA publica sempre por 100g
  const nutrients: Record<string, number> = {};
  let omega3 = 0;

  for (const fn of data.foodNutrients) {
    const amount = fn.amount;
    if (amount === undefined || amount === null) continue;
    const num = fn.nutrient.number;

    if (OMEGA3_NUMS.has(num)) { omega3 += amount; continue; }

    const key = USDA_NUM_TO_KEY[num];
    if (!key) continue;
    nutrients[key] = round(amount * factor);
  }

  if (omega3 > 0) nutrients.omega3 = round(omega3 * factor);
  if (nutrients.carbs !== undefined) {
    nutrients.netCarbs = round(nutrients.carbs - (nutrients.fiber ?? 0));
  }
  return { fdcId, description: data.description, nutrients };
}

function round(v: number): number {
  const abs = Math.abs(v);
  const digits = abs >= 100 ? 1 : abs >= 1 ? 2 : 4;
  return parseFloat(v.toFixed(digits));
}

async function main() {
  const [cmd, arg, gramsArg] = process.argv.slice(2);
  if (!KEY()) { console.error('USDA_API_KEY não definida'); process.exit(1); }

  if (cmd === 'search') {
    for (const f of await usdaSearch(arg)) console.log(`${f.fdcId}\t${f.description}`);
    return;
  }
  if (cmd === 'show') {
    const food = await usdaFood(Number(arg), Number(gramsArg ?? 100));
    console.log(`# ${food.fdcId} — ${food.description} (${gramsArg ?? 100}g)`);
    console.log(JSON.stringify(food.nutrients, null, 2));
    return;
  }
  console.error('uso: search <query> | show <fdcId> <gramas>');
  process.exit(1);
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
