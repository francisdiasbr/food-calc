import { Router, Request, Response } from 'express';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { DailyMeal } from '../models/DailyMeal.js';
import { Meal } from '../models/Meal.js';
import { Recipe } from '../models/Recipe.js';
import { calculateScore } from '../utils/nutriScore.js';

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

router.get('/image', async (req: Request<{}, {}, {}, { foodKey?: string; quantityKey?: string }>, res: Response) => {
  const { foodKey, quantityKey } = req.query;

  if (!foodKey) {
    res.status(400).json({ error: 'foodKey is required' });
    return;
  }

  try {
    const fav = await FavoriteFood.findOne({ foodKey, quantityKey }, { foodImage: 1 }).lean();
    if (!fav) {
      res.status(404).json({ error: 'Favorite not found' });
      return;
    }
    res.json({ foodImage: fav.foodImage ?? null });
  } catch (error) {
    console.error('[Favorites] Error loading image:', error);
    res.status(500).json({ error: 'Failed to load image' });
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

    // Helper: update DailyMeal entries by food name with new nutrients (scaled by gram ratio)
    async function updateDailyMealsForFood(name: string, nutrients: Nutrient[], gramBase: number | null) {
      const nameRe = new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
      const matches = await DailyMeal.find({ food: nameRe });
      for (const entry of matches) {
        const entryGrams = parseGrams(entry.quantity);
        const scale = gramBase && entryGrams ? entryGrams / gramBase : 1;
        const scaled = scaleNutrients(nutrients, scale);
        await DailyMeal.updateOne({ _id: entry._id }, { $set: { nutrients: scaled } });
        dailyMealsUpdated++;
      }
    }

    // 1. Direct DailyMeal entries for this food
    await updateDailyMealsForFood(fav.food, baseNutrients, baseGrams);

    // 2. Update Recipe ingredients → recompute totals → sync FavoriteFood → update diary entries for the recipe
    const recipes = await Recipe.find({ 'ingredients.food': { $regex: new RegExp(`^${foodNameLower}$`, 'i') } });
    for (const recipe of recipes) {
      let changed = false;
      const updatedIngredients = recipe.ingredients.map(ing => {
        if (ing.food.trim().toLowerCase() !== foodNameLower) return ing;
        const ingGrams = parseGrams(ing.quantity);
        const scale = baseGrams && ingGrams ? ingGrams / baseGrams : 1;
        const newNutrients = scaleNutrients(baseNutrients, scale);
        const cal = newNutrients.find(n => n.key === 'calories');
        changed = true;
        return { food: ing.food, quantity: ing.quantity, nutrients: newNutrients, calories: cal ? Math.round(cal.value) : ing.calories };
      });

      if (changed) {
        const total = sumNutrients(updatedIngredients.map(ing => (ing.nutrients ?? []) as Nutrient[]));
        const calTotal = total.find(n => n.key === 'calories');
        const totalCalories = calTotal ? Math.round(calTotal.value) : recipe.totalCalories;
        await Recipe.updateOne({ _id: recipe._id }, { $set: { ingredients: updatedIngredients, totalNutrients: total, totalCalories } });

        const recipeFoodKey = recipe.name.trim().toLowerCase();
        const perServingNutrients = scaleNutrients(total, 1 / recipe.servings);
        await FavoriteFood.findOneAndUpdate(
          { foodKey: recipeFoodKey, category: 'Receitas' },
          { $set: { nutrients: perServingNutrients } },
        );

        // Update diary entries that reference this recipe by name
        await updateDailyMealsForFood(recipe.name, perServingNutrients, null);
        recipesUpdated++;
      }
    }

    // 3. Update Meal ingredients → recompute totals → sync FavoriteFood → update diary entries
    const meals = await Meal.find({ 'ingredients.food': { $regex: new RegExp(`^${foodNameLower}$`, 'i') } });
    for (const meal of meals) {
      let changed = false;
      const updatedIngredients = meal.ingredients.map(ing => {
        if (ing.food.trim().toLowerCase() !== foodNameLower) return ing;
        const ingGrams = parseGrams(ing.quantity);
        const scale = baseGrams && ingGrams ? ingGrams / baseGrams : 1;
        const newNutrients = scaleNutrients(baseNutrients, scale);
        const cal = newNutrients.find(n => n.key === 'calories');
        changed = true;
        return { food: ing.food, quantity: ing.quantity, nutrients: newNutrients, calories: cal ? Math.round(cal.value) : ing.calories };
      });

      if (changed) {
        const total = sumNutrients(updatedIngredients.map(ing => (ing.nutrients ?? []) as Nutrient[]));
        const calTotal = total.find(n => n.key === 'calories');
        const totalCalories = calTotal ? Math.round(calTotal.value) : meal.totalCalories;
        await Meal.updateOne({ _id: meal._id }, { $set: { ingredients: updatedIngredients, totalNutrients: total, totalCalories } });

        const mealFoodKey = meal.name.trim().toLowerCase();
        await FavoriteFood.findOneAndUpdate(
          { foodKey: mealFoodKey, category: 'Refeições' },
          { $set: { nutrients: total } },
        );

        // Update diary entries that reference this meal by name
        await updateDailyMealsForFood(meal.name, total, null);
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
