import { Router, Request, Response } from 'express';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { DailyMeal } from '../models/DailyMeal.js';
import { Meal } from '../models/Meal.js';
import { Recipe } from '../models/Recipe.js';
import { calculateScore } from '../utils/nutriScore.js';

const router = Router();

const PROJECTION = {
  food: 1, quantity: 1, nutrients: 1, source: 1, category: 1,
  foodImage: 1, foodEN: 1, brand: 1, composition: 1,
  foodKey: 1, quantityKey: 1, nutriScore: 1, nutriScoreGrade: 1,
};

let cache: unknown[] | null = null;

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
  nutrients: Array<{
    key: string;
    label: string;
    value: number;
    unit: string;
    dv: number;
    percent: number;
  }>;
}

interface DeleteRequest {
  foodKey?: string;
  quantityKey?: string;
}

router.get('/', async (_req: Request, res: Response) => {
  try {
    if (!cache) await loadCache();
    res.json(cache);
  } catch (error) {
    console.error('[Favorites] Error listing:', error);
    res.status(500).json({ error: 'Failed to list favorites' });
  }
});

router.post('/', async (req: Request<{}, {}, FavoriteRequest>, res: Response) => {
  const { food, quantity, source, category, image, foodImage, foodEN, nutrients, composition, brand } = req.body;

  if (!food || !nutrients) {
    res.status(400).json({ error: 'food and nutrients are required' });
    return;
  }

  const foodKey = req.body.foodKey || food.trim().toLowerCase();
  const quantityKey = req.body.quantityKey ?? (quantity || '').trim().toLowerCase();

  try {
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
  } catch (error) {
    console.error('[Favorites] Error saving:', error);
    res.status(500).json({ error: 'Failed to save favorite' });
  }
});

router.patch('/', async (req: Request<{}, {}, { foodKey: string; quantityKey?: string; food?: string; category?: string; foodImage?: string; foodEN?: string; composition?: string; brand?: string; nutrients?: FavoriteRequest['nutrients'] }>, res: Response) => {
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

  try {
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
  } catch (error) {
    console.error('[Favorites] Error updating:', error);
    res.status(500).json({ error: 'Failed to update favorite' });
  }
});

router.delete('/', async (req: Request<{}, {}, DeleteRequest>, res: Response) => {
  const { foodKey, quantityKey } = req.body;

  if (!foodKey) {
    res.status(400).json({ error: 'foodKey is required' });
    return;
  }

  try {
    await FavoriteFood.deleteOne({ foodKey, quantityKey });
    cache = null;
    console.log(`[Favorites] Removed: "${foodKey}" (${quantityKey})`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Favorites] Error removing:', error);
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

// Parse grams or ml from a quantity string, e.g. "100g", "200ml", "1 unidade (50g)"
function parseGrams(quantity: string): number | null {
  const parenG = quantity.match(/\((\d+(?:\.\d+)?)g\)/i);
  if (parenG) return parseFloat(parenG[1]);
  const gMatch = quantity.match(/(\d+(?:\.\d+)?)\s*g\b/i);
  if (gMatch) return parseFloat(gMatch[1]);
  const mlMatch = quantity.match(/(\d+(?:\.\d+)?)\s*ml\b/i);
  if (mlMatch) return parseFloat(mlMatch[1]);
  return null;
}

type Nutrient = { key: string; label: string; value: number; unit: string; dv: number; percent: number };

function scaleNutrients(base: Nutrient[], scale: number): Nutrient[] {
  return base.map(n => {
    const value = parseFloat((n.value * scale).toFixed(2));
    const percent = n.dv > 0 ? Math.round((value / n.dv) * 100) : 0;
    return { ...n, value, percent };
  });
}

function sumNutrients(all: Nutrient[][]): Nutrient[] {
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

router.post('/propagate', async (req: Request<{}, {}, { foodKey: string; quantityKey: string }>, res: Response) => {
  const { foodKey, quantityKey } = req.body;

  if (!foodKey || !quantityKey) {
    res.status(400).json({ error: 'foodKey and quantityKey are required' });
    return;
  }

  try {
    const fav = await FavoriteFood.findOne({ foodKey, quantityKey }).lean();
    if (!fav) {
      res.status(404).json({ error: 'Favorite not found' });
      return;
    }

    const baseGrams = parseGrams(fav.quantity);
    const baseNutrients = fav.nutrients as Nutrient[];
    const foodNameLower = fav.food.trim().toLowerCase();

    let dailyMealsUpdated = 0;
    let recipesUpdated = 0;
    let mealsUpdated = 0;

    // Update DailyMeal entries
    const dailyMatches = await DailyMeal.find({ food: { $regex: new RegExp(`^${foodNameLower}$`, 'i') } });
    for (const entry of dailyMatches) {
      const entryGrams = parseGrams(entry.quantity);
      const scale = baseGrams && entryGrams ? entryGrams / baseGrams : 1;
      entry.nutrients = scaleNutrients(baseNutrients, scale) as typeof entry.nutrients;
      await entry.save();
      dailyMealsUpdated++;
    }

    // Update Recipe ingredients and recompute totalNutrients
    const recipes = await Recipe.find({ 'ingredients.food': { $regex: new RegExp(`^${foodNameLower}$`, 'i') } });
    for (const recipe of recipes) {
      let changed = false;
      for (const ing of recipe.ingredients) {
        if (ing.food.trim().toLowerCase() !== foodNameLower) continue;
        const ingGrams = parseGrams(ing.quantity);
        const scale = baseGrams && ingGrams ? ingGrams / baseGrams : 1;
        const newNutrients = scaleNutrients(baseNutrients, scale);
        ing.nutrients = newNutrients as typeof ing.nutrients;
        const cal = newNutrients.find(n => n.key === 'calories');
        if (cal) ing.calories = Math.round(cal.value);
        changed = true;
      }
      if (changed) {
        const allIngNutrients = recipe.ingredients.map(ing => (ing.nutrients ?? []) as Nutrient[]);
        const total = sumNutrients(allIngNutrients);
        recipe.totalNutrients = total as typeof recipe.totalNutrients;
        const calTotal = total.find(n => n.key === 'calories');
        if (calTotal) recipe.totalCalories = Math.round(calTotal.value);
        await recipe.save();

        // Sync to FavoriteFood entry for this recipe
        const recipeFoodKey = recipe.name.trim().toLowerCase();
        const perServingNutrients = scaleNutrients(total, 1 / recipe.servings);
        const perServingCal = perServingNutrients.find(n => n.key === 'calories');
        await FavoriteFood.findOneAndUpdate(
          { foodKey: recipeFoodKey, category: 'Receitas' },
          { nutrients: perServingNutrients, totalCalories: perServingCal ? Math.round(perServingCal.value) : undefined },
        );
        recipesUpdated++;
      }
    }

    // Update Meal ingredients and recompute totalNutrients
    const meals = await Meal.find({ 'ingredients.food': { $regex: new RegExp(`^${foodNameLower}$`, 'i') } });
    for (const meal of meals) {
      let changed = false;
      for (const ing of meal.ingredients) {
        if (ing.food.trim().toLowerCase() !== foodNameLower) continue;
        const ingGrams = parseGrams(ing.quantity);
        const scale = baseGrams && ingGrams ? ingGrams / baseGrams : 1;
        const newNutrients = scaleNutrients(baseNutrients, scale);
        ing.nutrients = newNutrients as typeof ing.nutrients;
        const cal = newNutrients.find(n => n.key === 'calories');
        if (cal) ing.calories = Math.round(cal.value);
        changed = true;
      }
      if (changed) {
        const allIngNutrients = meal.ingredients.map(ing => (ing.nutrients ?? []) as Nutrient[]);
        const total = sumNutrients(allIngNutrients);
        meal.totalNutrients = total as typeof meal.totalNutrients;
        const calTotal = total.find(n => n.key === 'calories');
        if (calTotal) meal.totalCalories = Math.round(calTotal.value);
        await meal.save();

        // Sync to FavoriteFood entry for this meal
        const mealFoodKey = meal.name.trim().toLowerCase();
        await FavoriteFood.findOneAndUpdate(
          { foodKey: mealFoodKey, category: 'Refeições' },
          { nutrients: total },
        );
        mealsUpdated++;
      }
    }

    cache = null;
    console.log(`[Favorites] Propagated "${fav.food}": ${dailyMealsUpdated} daily, ${recipesUpdated} recipes, ${mealsUpdated} meals`);
    res.json({ dailyMealsUpdated, recipesUpdated, mealsUpdated });
  } catch (error) {
    console.error('[Favorites] Error propagating:', error);
    res.status(500).json({ error: 'Failed to propagate nutrients' });
  }
});

export default router;
