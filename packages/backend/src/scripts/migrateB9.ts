import dotenv from 'dotenv';
dotenv.config({ path: 'packages/backend/.env' });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { NutritionCache } from '../models/NutritionCache.js';
import { DailyMeal } from '../models/DailyMeal.js';
import { Meal } from '../models/Meal.js';
import { Recipe } from '../models/Recipe.js';

const FROM = 'folate';
const TO = 'vitaminB9';
const FILTER = { [`nutrients.key`]: FROM };
const ARRAY_FILTERS = [{ 'elem.key': FROM }];

async function updateFlat(model: mongoose.Model<any>, name: string, field = 'nutrients') {
  const result = await model.updateMany(
    { [`${field}.key`]: FROM },
    { $set: { [`${field}.$[elem].key`]: TO } },
    { arrayFilters: ARRAY_FILTERS }
  );
  console.log(`[${name}] ${field}: ${result.modifiedCount} documento(s) atualizado(s)`);
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('MONGODB_URI not set'); process.exit(1); }

  await mongoose.connect(uri);
  console.log('[Migrate B9] Conectado ao MongoDB');
  console.log(`[Migrate B9] Renomeando chave "${FROM}" → "${TO}"\n`);

  await updateFlat(FavoriteFood, 'FavoriteFood');
  await updateFlat(NutritionCache, 'NutritionCache');
  await updateFlat(DailyMeal, 'DailyMeal');

  // Meal: nutrients aninhados em ingredients + totalNutrients
  const mealIngr = await Meal.updateMany(
    { 'ingredients.nutrients.key': FROM },
    { $set: { 'ingredients.$[].nutrients.$[elem].key': TO } },
    { arrayFilters: ARRAY_FILTERS }
  );
  console.log(`[Meal] ingredients.nutrients: ${mealIngr.modifiedCount} documento(s) atualizado(s)`);
  await updateFlat(Meal, 'Meal', 'totalNutrients');

  // Recipe: mesma estrutura
  const recipeIngr = await Recipe.updateMany(
    { 'ingredients.nutrients.key': FROM },
    { $set: { 'ingredients.$[].nutrients.$[elem].key': TO } },
    { arrayFilters: ARRAY_FILTERS }
  );
  console.log(`[Recipe] ingredients.nutrients: ${recipeIngr.modifiedCount} documento(s) atualizado(s)`);
  await updateFlat(Recipe, 'Recipe', 'totalNutrients');

  console.log('\n[Migrate B9] Concluído.');
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
