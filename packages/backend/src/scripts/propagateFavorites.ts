import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { DailyMeal } from '../models/DailyMeal.js';
import { Recipe } from '../models/Recipe.js';

/**
 * Propaga os favoritos corrigidos pela auditoria USDA para o histórico, que guarda
 * cópias congeladas dos nutrientes (DailyMeal e Recipe.ingredients não têm foodKey).
 *
 * A escala vem da QUANTIDADE, não da razão de calorias: registros antigos do mesmo
 * alimento podem ter kcal de versões diferentes do favorito (Leite Semi 200 ml aparece
 * com 78 e com 84 kcal), e escalar pela porção reconcilia todos no valor atual. Também
 * é o único jeito correto para a sobrecoxa, que mudou de crua para assada — os valores
 * mudaram de natureza, não de escala.
 *
 * Dry-run por padrão. Para gravar:  npx tsx src/scripts/propagateFavorites.ts --apply
 */

/** Categorias já auditadas contra o USDA — cresce a cada rodada da auditoria */
const CATEGORIES = [
  'Proteínas', 'Carnes', 'Laticínios',
  'Crucíferas', 'Legumes', 'Tubérculos', 'Cereais', 'Leguminosas', 'Grãos', 'Oleaginosas',
  'Frutas Tropicais', 'Frutas Cítricas', 'Frutas Subtropicais',
  'Bagas & Frutas Vermelhas', 'Cucurbitáceas', 'Rosáceas Drupas', 'Rosáceas Pomóideas',
  'Massas', 'Pães', 'Condimentos', 'Não categorizado',
  'Farinhas', 'Gorduras', 'Industrializado', 'Doces', 'Fast Food', 'Bebidas',
  'Farinhas', 'Gorduras', 'Industrializado', 'Doces', 'Fast Food', 'Bebidas',
];
const APPLY = process.argv.includes('--apply');

interface Nutrient {
  key: string; label: string; value: number; unit: string; dv: number; percent: number;
}

/**
 * Peso real da porção para alimentos cuja string de quantidade não traz grama nem ml.
 * Compartilhado com `matchUsda.ts` e `auditFoods.ts`.
 */
export const GRAMS_BY_FOOD: Record<string, number> = {
  manga: 337,                      // "1" = uma manga inteira
  'Rúcula': 20,                    // "1 xícara"
  'suco de maracujá': 100,         // "1 porção"
  'CHOColate AO LEITE 25g': 25,    // "1 UN" — a gramagem está no próprio nome
};

/** Resolve a quantidade de um alimento, caindo no peso conhecido quando a string não diz */
export function resolveAmount(food: string, quantity: string): number | null {
  return GRAMS_BY_FOOD[food] ?? parseAmount(quantity);
}

/** Gramas/ml de uma string de quantidade: "1 unidade (43g)", "250 ml", "100 gram (100g)", "600" */
export function parseAmount(quantity: string): number | null {
  const q = quantity.trim();
  // "(43g)" / "(100 ml)" — o valor entre parênteses é o peso real da porção
  const paren = q.match(/\((\d+(?:[.,]\d+)?)\s*(g|ml)\s*\)/i);
  if (paren) return num(paren[1]);

  const kg = q.match(/(\d+(?:[.,]\d+)?)\s*kg\b/i);
  if (kg) return num(kg[1]) * 1000;

  const g = q.match(/(\d+(?:[.,]\d+)?)\s*g(?:ram[s]?)?\b/i);
  if (g) return num(g[1]);

  const ml = q.match(/(\d+(?:[.,]\d+)?)\s*ml\b/i);
  if (ml) return num(ml[1]);

  // número solto: mesma unidade do favorito
  const bare = q.match(/^(\d+(?:[.,]\d+)?)$/);
  return bare ? num(bare[1]) : null;
}

/** Número de porções de uma entrada de receita no diário: "1 porção", "0,5", "2 porções" */
function parseServings(quantity: string): number {
  const m = quantity.trim().match(/^(\d+(?:[.,]\d+)?)/);
  return m ? num(m[1]) : 1;
}

function num(s: string): number {
  return parseFloat(s.replace(',', '.'));
}

function scale(nutrients: Nutrient[], factor: number): Nutrient[] {
  return nutrients.map(n => {
    const value = round(n.value * factor);
    return { ...n, value, percent: n.dv > 0 ? Math.round((value / n.dv) * 100) : 0 };
  });
}

function round(v: number): number {
  const abs = Math.abs(v);
  return parseFloat(v.toFixed(abs >= 100 ? 1 : abs >= 1 ? 2 : 4));
}

/**
 * Espalhar um subdocumento do Mongoose com {...n} copia as propriedades internas, não os
 * campos do schema. Tudo que sai de um documento hidratado precisa passar por aqui.
 */
function plain(n: Nutrient): Nutrient {
  const { key, label, value, unit, dv, percent } = n;
  return { key, label, value, unit, dv, percent };
}

function kcalOf(nutrients: Nutrient[]): number {
  return nutrients.find(n => n.key === 'calories')?.value ?? 0;
}

interface Source { food: string; quantity: string; amount: number; nutrients: Nutrient[] }

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('MONGODB_URI not set'); process.exit(1); }
  await mongoose.connect(uri);
  console.log(APPLY ? '>>> GRAVANDO\n' : '>>> DRY-RUN (use --apply para gravar)\n');
  // Mudanças grandes merecem conferência humana: normalmente indicam que a quantidade
  // registrada não bate com a que gerou os nutrientes gravados na época.
  const bigMoves: string[] = [];
  const flagBig = (what: string, before: number, after: number) => {
    if (before > 0 && Math.abs(after - before) / before > 0.25) {
      bigMoves.push(`${what}: ${before.toFixed(1)} → ${after.toFixed(1)} kcal (${((after - before) / before * 100).toFixed(0)}%)`);
    }
  };

  // Dois índices: o exato tem precedência sobre o normalizado, porque existem favoritos
  // que só diferem por maiúscula e NÃO são o mesmo produto — "pão de queijo" (408 kcal/100g)
  // e "Pão de queijo" (288 kcal/100g). Fundir os dois reescalava o diário pelo produto errado.
  // Entre porções múltiplas do mesmo produto (Leite Integral 200 e 250 ml) qualquer uma serve,
  // pois são proporcionais.
  const favorites = await FavoriteFood
    .find({ category: { $in: CATEGORIES } }, { foodImage: 0, image: 0 })
    .lean();
  const exact = new Map<string, Source>();
  const loose = new Map<string, Source>();
  for (const fav of favorites as unknown as { food: string; quantity: string; nutrients: Nutrient[] }[]) {
    const amount = resolveAmount(fav.food, fav.quantity);
    if (amount === null) { console.log(`⚠️  favorito com quantidade não parseável: "${fav.food}" (${fav.quantity})`); continue; }
    const src: Source = { food: fav.food, quantity: fav.quantity, amount, nutrients: fav.nutrients };
    const name = fav.food.trim();
    if (!exact.has(name)) exact.set(name, src);
    const lower = name.toLowerCase();
    if (!loose.has(lower)) loose.set(lower, src);
  }
  const lookup = (food: string) => exact.get(food.trim()) ?? loose.get(food.trim().toLowerCase());
  console.log(`${exact.size} favoritos de referência em ${CATEGORIES.join(', ')}\n`);

  // ---------- 1. Entradas avulsas do diário ----------
  console.log('--- diário (entradas de alimento) ---');
  const meals = await DailyMeal.find({ source: { $ne: 'receita' } });
  let mealCount = 0, renamed = 0;
  for (const meal of meals) {
    const src = lookup(meal.food);
    if (!src) continue;
    const amount = resolveAmount(meal.food, meal.quantity);
    if (amount === null) { console.log(`  ⚠️  quantidade não parseável: "${meal.food}" (${meal.quantity}) — pulado`); continue; }

    const factor = amount / src.amount;
    const before = kcalOf(meal.nutrients as unknown as Nutrient[]);
    const nutrients = scale(src.nutrients, factor);
    const nameFix = meal.food !== src.food ? `  [nome: "${meal.food}" → "${src.food}"]` : '';
    if (nameFix) renamed++;

    console.log(`  ${meal.date} ${src.food.padEnd(26)} ${meal.quantity.padEnd(18)} ×${factor.toFixed(3)}  ${before.toFixed(1)} → ${kcalOf(nutrients).toFixed(1)} kcal  (${meal.nutrients.length}→${nutrients.length} nutr.)${nameFix}`);
    flagBig(`diário ${meal.date} "${src.food}" (${meal.quantity})`, before, kcalOf(nutrients));
    mealCount++;
    if (APPLY) {
      meal.set('nutrients', nutrients);
      meal.food = src.food;
      await meal.save();
    }
  }
  console.log(`  → ${mealCount} entradas${renamed ? `, ${renamed} renomeadas` : ''}\n`);

  // ---------- 2. Ingredientes de receitas ----------
  console.log('--- receitas ---');
  const recipes = await Recipe.find();
  const touched: typeof recipes = [];
  const perServingByRecipe = new Map<string, Nutrient[]>();
  for (const recipe of recipes) {
    const changes: string[] = [];
    for (const ing of recipe.ingredients) {
      const src = lookup(ing.food);
      if (!src) continue;
      const amount = resolveAmount(ing.food, ing.quantity);
      if (amount === null) { console.log(`  ⚠️  "${recipe.name}" / "${ing.food}" (${ing.quantity}) — não parseável, pulado`); continue; }

      const nutrients = scale(src.nutrients, amount / src.amount);
      changes.push(`${ing.food} ${ing.calories ?? 0} → ${kcalOf(nutrients).toFixed(0)} kcal`);
      flagBig(`receita "${recipe.name}" / ingrediente "${ing.food}" (${ing.quantity})`, ing.calories ?? 0, kcalOf(nutrients));
      ing.calories = Math.round(kcalOf(nutrients));
      ing.nutrients = nutrients;
    }
    if (!changes.length) continue;
    recipe.markModified('ingredients');

    // Totais recalculados a partir de TODOS os ingredientes, não só dos corrigidos
    const totals = new Map<string, Nutrient>();
    for (const ing of recipe.ingredients) {
      for (const n of (ing.nutrients ?? []) as unknown as Nutrient[]) {
        const acc = totals.get(n.key);
        if (acc) acc.value = round(acc.value + n.value);
        else totals.set(n.key, plain(n));
      }
    }
    for (const n of totals.values()) n.percent = n.dv > 0 ? Math.round((n.value / n.dv) * 100) : 0;

    const totalNutrients = [...totals.values()];
    const beforeTotal = recipe.totalCalories ?? 0;
    recipe.totalCalories = Math.round(kcalOf(totalNutrients));
    recipe.set('totalNutrients', totalNutrients);
    perServingByRecipe.set(String(recipe._id), totalNutrients.map(n => ({ ...n, value: round(n.value / recipe.servings) })));

    console.log(`  ${recipe.name} (${recipe.servings} porções): total ${beforeTotal} → ${recipe.totalCalories} kcal`);
    for (const c of changes) console.log(`      ${c}`);
    touched.push(recipe);
    if (APPLY) await recipe.save();
  }
  console.log(`  → ${touched.length} receitas\n`);

  // ---------- 3. Entradas de receita no diário ----------
  console.log('--- diário (entradas de receita) ---');
  let recipeMeals = 0;
  for (const recipe of touched) {
    const perServing = perServingByRecipe.get(String(recipe._id)) ?? [];
    const entries = await DailyMeal.find({ food: recipe.name, source: 'receita' });
    for (const entry of entries) {
      const servings = parseServings(entry.quantity);
      const nutrients = scale(perServing, servings);
      const before = kcalOf(entry.nutrients as unknown as Nutrient[]);
      console.log(`  ${entry.date} ${recipe.name.padEnd(24)} ${entry.quantity.padEnd(12)} ×${servings}  ${before.toFixed(1)} → ${kcalOf(nutrients).toFixed(1)} kcal`);
      recipeMeals++;
      if (APPLY) { entry.set('nutrients', nutrients); await entry.save(); }
    }
  }
  console.log(`  → ${recipeMeals} entradas`);

  if (bigMoves.length) {
    console.log(`\n⚠️  ${bigMoves.length} mudanças acima de 25% — confira se a quantidade registrada está certa:`);
    for (const m of bigMoves) console.log(`  ${m}`);
  }

  await mongoose.disconnect();
}

if (require.main === module) main().catch(err => { console.error(err); process.exit(1); });
