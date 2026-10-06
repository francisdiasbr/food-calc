import type { Model } from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { DailyMeal } from '../models/DailyMeal.js';
import { Meal } from '../models/Meal.js';
import { Recipe } from '../models/Recipe.js';
import type { Ingredient, Nutrient } from '../models/shared.js';
import { propagateRecipeToDiary } from '../utils/servings.js';
import { scaleNutrients, sumNutrients } from '../utils/nutrients.js';
import { parseGrams } from '../utils/quantity.js';
import { toKey } from '../utils/keys.js';

interface PropagatedFavorite {
  food: string;
  quantity: string;
  nutrients: Nutrient[];
}

interface Composition {
  _id: unknown;
  name: string;
  ingredients: Ingredient[];
  totalCalories?: number;
}

export interface PropagateResult {
  dailyMealsUpdated: number;
  recipesUpdated: number;
  mealsUpdated: number;
}

function escapeRegex(text: string): RegExp {
  return new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
}

// Reaplica os nutrientes de um favorito nos ingredientes de receitas ou refeições que o usam
// e recalcula os totais. `onUpdated` recebe cada documento alterado com o novo total.
async function recomputeIngredients<T extends Composition>(
  model: Model<T>,
  fav: PropagatedFavorite,
  onUpdated: (doc: T, total: Nutrient[]) => Promise<void>,
): Promise<number> {
  const baseGrams = parseGrams(fav.quantity);
  const foodNameLower = fav.food.trim().toLowerCase();
  const docs = await model.find({ 'ingredients.food': escapeRegex(foodNameLower) }).lean<T[]>();

  for (const doc of docs) {
    const ingredients = doc.ingredients.map(ing => {
      if (ing.food.trim().toLowerCase() !== foodNameLower) return ing;
      const ingGrams = parseGrams(ing.quantity);
      const nutrients = scaleNutrients(fav.nutrients, baseGrams && ingGrams ? ingGrams / baseGrams : 1);
      const cal = nutrients.find(n => n.key === 'calories');
      return { food: ing.food, quantity: ing.quantity, nutrients, calories: cal ? Math.round(cal.value) : ing.calories };
    });
    const total = sumNutrients(ingredients.map(ing => ing.nutrients ?? []));
    const calTotal = total.find(n => n.key === 'calories');
    const totalCalories = calTotal ? Math.round(calTotal.value) : doc.totalCalories;
    await model.updateOne({ _id: doc._id }, { $set: { ingredients, totalNutrients: total, totalCalories } });
    await onUpdated(doc, total);
  }
  return docs.length;
}

// Propaga os nutrientes de um favorito para o diário, as receitas e as refeições que o usam.
export async function propagateFavorite(fav: PropagatedFavorite): Promise<PropagateResult> {
  const baseGrams = parseGrams(fav.quantity);
  let dailyMealsUpdated = 0;

  // Update DailyMeal entries by food name with new nutrients (scaled by gram ratio)
  async function updateDailyMealsForFood(name: string, nutrients: Nutrient[], gramBase: number | null) {
    const matches = await DailyMeal.find({ food: escapeRegex(name) }).select('quantity').lean();
    if (matches.length === 0) return;
    await DailyMeal.bulkWrite(matches.map(entry => {
      const entryGrams = parseGrams(entry.quantity);
      const scale = gramBase && entryGrams ? entryGrams / gramBase : 1;
      return { updateOne: { filter: { _id: entry._id }, update: { $set: { nutrients: scaleNutrients(nutrients, scale) } } } };
    }));
    dailyMealsUpdated += matches.length;
  }

  // 1. Direct DailyMeal entries for this food
  await updateDailyMealsForFood(fav.food, fav.nutrients, baseGrams);

  // 2. Recipes that use it → diary entries of the recipe, scaled by the servings of each one
  const recipesUpdated = await recomputeIngredients(Recipe, fav, async (recipe, total) => {
    dailyMealsUpdated += await propagateRecipeToDiary(recipe.name, scaleNutrients(total, 1 / recipe.servings));
  });

  // 3. Meals that use it → sync the meal's FavoriteFood → diary entries of the meal
  const mealsUpdated = await recomputeIngredients(Meal, fav, async (meal, total) => {
    await FavoriteFood.updateOne({ foodKey: toKey(meal.name), category: 'Refeições' }, { $set: { nutrients: total } });
    await updateDailyMealsForFood(meal.name, total, null);
  });

  return { dailyMealsUpdated, recipesUpdated, mealsUpdated };
}
