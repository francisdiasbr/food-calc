import { Router, Request, Response } from 'express';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { DailyMeal } from '../models/DailyMeal.js';
import { Meal } from '../models/Meal.js';
import { Recipe } from '../models/Recipe.js';
import { calculateScore } from '../utils/nutriScore.js';
import type { Model } from 'mongoose';
import type { Ingredient, Nutrient } from '../models/shared.js';
import { propagateRecipeToDiary } from '../utils/servings.js';
import { scaleNutrients, sumNutrients } from '../utils/nutrients.js';
import { parseGrams } from '../utils/quantity.js';
import { toKey } from '../utils/keys.js';
import { handle } from '../utils/handle.js';

const router = Router();

const PROJECTION = {
  food: 1, quantity: 1, nutrients: 1, source: 1, category: 1,
  foodEN: 1, brand: 1, composition: 1,
  // foodImage fica de fora: 75 itens guardam base64 (~110 MB no total).
  // A imagem é carregada sob demanda por GET /image ao abrir o detalhe.
  foodKey: 1, quantityKey: 1, nutriScore: 1, nutriScoreGrade: 1,
  createdAt: 1, // ordena a visão "Recentes" na aba Alimentos
};

let cache: unknown[] | null = null;

// Para quem grava FavoriteFood fora deste arquivo (ex.: meals.ts)
export function invalidateFavoritesCache() {
  cache = null;
}

async function loadCache() {
  cache = await FavoriteFood.find({}, PROJECTION).lean();
}

// Pre-warm cache on module load (non-blocking)
loadCache().catch(() => {});

interface FavoriteRequest {
  food: string;
  quantity: string;
  source?: string;
  category?: string;
  image?: string;
  foodImage?: string;
  foodEN?: string;
  foodKey?: string;
  quantityKey?: string;
  composition?: string;
  brand?: string;
  nutrients: Nutrient[];
}

interface DeleteRequest {
  foodKey?: string;
  quantityKey?: string;
}

router.get('/', handle('[Favorites] Error listing:', 'Failed to list favorites', async (_req: Request, res: Response) => {
  if (!cache) await loadCache();
  res.json(cache);
}));

router.get('/image', handle('[Favorites] Error loading image:', 'Failed to load image', async (req: Request<{}, {}, {}, { foodKey?: string; quantityKey?: string }>, res: Response) => {
  const { foodKey, quantityKey } = req.query;

  if (!foodKey) {
    res.status(400).json({ error: 'foodKey is required' });
    return;
  }

  const fav = await FavoriteFood.findOne({ foodKey, quantityKey }, { foodImage: 1 }).lean();
  if (!fav) {
    res.status(404).json({ error: 'Favorite not found' });
    return;
  }
  res.json({ foodImage: fav.foodImage ?? null });
}));

router.post('/', handle('[Favorites] Error saving:', 'Failed to save favorite', async (req: Request<{}, {}, FavoriteRequest>, res: Response) => {
  const { food, quantity, source, category, image, foodImage, foodEN, nutrients, composition, brand } = req.body;

  if (!food || !nutrients) {
    res.status(400).json({ error: 'food and nutrients are required' });
    return;
  }

  const foodKey = req.body.foodKey || food.trim().toLowerCase();
  const quantityKey = req.body.quantityKey ?? (quantity || '').trim().toLowerCase();

  // Only include fields that are actually provided, so we don't overwrite
  // existing values (e.g. foodImage populated by /populate-food-images skill)
  const { nutriScore, nutriScoreGrade } = calculateScore(nutrients, category, quantity);
  const updateFields: Record<string, unknown> = { foodKey, quantityKey, food, quantity, source, nutrients, nutriScore, nutriScoreGrade: nutriScoreGrade ?? null };
  if (category) updateFields.category = category;
  if (image) updateFields.image = image;
  if (foodImage) updateFields.foodImage = foodImage;
  if (foodEN) updateFields.foodEN = foodEN;
  if (composition) updateFields.composition = composition;
  if (brand) updateFields.brand = brand;

  const saved = await FavoriteFood.findOneAndUpdate(
    { foodKey, quantityKey },
    updateFields,
    { upsert: true, new: true }
  );

  cache = null;
  console.log(`[Favorites] Saved: "${food}" (${quantity})`);
  res.json(saved);
}));

router.patch('/', handle('[Favorites] Error updating:', 'Failed to update favorite', async (req: Request<{}, {}, { foodKey: string; quantityKey?: string; food?: string; category?: string; foodImage?: string; foodEN?: string; composition?: string; brand?: string; nutrients?: FavoriteRequest['nutrients'] }>, res: Response) => {
  const { foodKey, quantityKey, food, category, foodImage, foodEN, composition, brand, nutrients } = req.body;

  if (!foodKey || (!food && !category && !foodImage && !foodEN && !composition && !brand && !nutrients)) {
    res.status(400).json({ error: 'foodKey and at least one field to update are required' });
    return;
  }

  const update: Record<string, unknown> = {};
  if (food) update.food = food;
  if (category) update.category = category;
  if (foodImage) update.foodImage = foodImage;
  if (foodEN) update.foodEN = foodEN;
  if (composition) update.composition = composition;
  if (brand !== undefined) update.brand = brand || null;
  if (nutrients) update.nutrients = nutrients;

  if (category || nutrients) {
    const existing = await FavoriteFood.findOne({ foodKey, quantityKey });
    if (existing) {
      const effectiveNutrients = nutrients ?? existing.nutrients;
      const effectiveCategory = category ?? existing.category;
      const { nutriScore, nutriScoreGrade } = calculateScore(effectiveNutrients, effectiveCategory, existing.quantity);
      update.nutriScore = nutriScore;
      update.nutriScoreGrade = nutriScoreGrade ?? null;
    }
  }

  const updated = await FavoriteFood.findOneAndUpdate(
    { foodKey, quantityKey },
    update,
    { new: true }
  );

  if (!updated) {
    res.status(404).json({ error: 'Favorite not found' });
    return;
  }

  cache = null;
  console.log(`[Favorites] Updated: "${foodKey}"${food ? ` → "${food}"` : ''}${nutrients ? ' (nutrients)' : ''}`);
  res.json({ success: true });
}));

router.delete('/', handle('[Favorites] Error removing:', 'Failed to remove favorite', async (req: Request<{}, {}, DeleteRequest>, res: Response) => {
  const { foodKey, quantityKey } = req.body;

  if (!foodKey) {
    res.status(400).json({ error: 'foodKey is required' });
    return;
  }

  await FavoriteFood.deleteOne({ foodKey, quantityKey });
  cache = null;
  console.log(`[Favorites] Removed: "${foodKey}" (${quantityKey})`);
  res.json({ success: true });
}));

function escapeRegex(text: string): RegExp {
  return new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
}

interface Composition {
  _id: unknown;
  name: string;
  ingredients: Ingredient[];
  totalCalories?: number;
}

// Reaplica os nutrientes de um favorito nos ingredientes de receitas ou refeições que o usam
// e recalcula os totais. `onUpdated` recebe cada documento alterado com o novo total.
async function recomputeIngredients<T extends Composition>(
  model: Model<any>,
  fav: { food: string; quantity: string; nutrients: Nutrient[] },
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

router.post('/propagate', handle('[Favorites] Error propagating:', 'Failed to propagate nutrients', async (req: Request<{}, {}, { foodKey: string; quantityKey: string }>, res: Response) => {
  const { foodKey, quantityKey } = req.body;

  if (!foodKey || !quantityKey) {
    res.status(400).json({ error: 'foodKey and quantityKey are required' });
    return;
  }

  const fav = await FavoriteFood.findOne({ foodKey, quantityKey }).lean();
  if (!fav) {
    res.status(404).json({ error: 'Favorite not found' });
    return;
  }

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
  const recipesUpdated = await recomputeIngredients<Composition & { servings: number }>(Recipe, fav, async (recipe, total) => {
    dailyMealsUpdated += await propagateRecipeToDiary(recipe.name, scaleNutrients(total, 1 / recipe.servings));
  });

  // 3. Meals that use it → sync the meal's FavoriteFood → diary entries of the meal
  const mealsUpdated = await recomputeIngredients(Meal, fav, async (meal, total) => {
    await FavoriteFood.updateOne({ foodKey: toKey(meal.name), category: 'Refeições' }, { $set: { nutrients: total } });
    await updateDailyMealsForFood(meal.name, total, null);
  });

  cache = null;
  console.log(`[Favorites] Propagated "${fav.food}": ${dailyMealsUpdated} daily, ${recipesUpdated} recipes, ${mealsUpdated} meals`);
  res.json({ dailyMealsUpdated, recipesUpdated, mealsUpdated });
}));

export default router;
