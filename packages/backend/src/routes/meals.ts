import { Router, Request, Response } from 'express';
import { Meal } from '../models/Meal.js';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { toKey } from '../utils/keys.js';
import { invalidateFavoritesCache } from './favorites.js';
import { handle } from '../utils/handle.js';
import { pickDefined } from '../utils/pick.js';
import type { Nutrient } from '../models/shared.js';

const router = Router();

const MEAL_CATEGORY = 'Refeições';

// Espelha a refeição como favorito na categoria "Refeições". O filtro do upsert difere entre
// criação (foodKey + quantityKey) e edição (foodKey + categoria), por isso vem de `matchBy`.
async function syncMealFavorite(name: string, ingredientsCount: number, nutrients: Nutrient[], matchBy: 'quantityKey' | 'category') {
  const foodKey = toKey(name);
  const quantity = `${ingredientsCount} ingrediente${ingredientsCount !== 1 ? 's' : ''}`;
  const quantityKey = toKey(quantity);

  await FavoriteFood.findOneAndUpdate(
    matchBy === 'quantityKey' ? { foodKey, quantityKey } : { foodKey, category: MEAL_CATEGORY },
    { foodKey, quantityKey, food: name, quantity, source: 'manual', category: MEAL_CATEGORY, nutrients },
    { upsert: true, new: true }
  );
}

router.get('/', handle('[Meals] Error listing:', 'Failed to list meals', async (_req: Request, res: Response) => {
  const meals = await Meal.find().sort({ updatedAt: -1 }).lean();
  res.json(meals);
}));

router.post('/', handle('[Meals] Error creating:', 'Failed to create meal', async (req: Request, res: Response) => {
  const { name, ingredients, totalCalories, totalNutrients } = req.body;

  if (!name || !ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    res.status(400).json({ error: 'name and at least one ingredient are required' });
    return;
  }

  const meal = await Meal.create({ name, ingredients, totalCalories, totalNutrients });

  // Also save as favorite under "Refeições" category
  if (totalNutrients && totalNutrients.length > 0) {
    await syncMealFavorite(name, ingredients.length, totalNutrients, 'quantityKey');
    invalidateFavoritesCache();
  }

  res.status(201).json(meal);
}));

router.patch('/:id', handle('[Meals] Error updating:', 'Failed to update meal', async (req: Request, res: Response) => {
  const { name, ingredients, totalNutrients } = req.body;
  const existing = await Meal.findById(req.params.id);
  if (!existing) { res.status(404).json({ error: 'Meal not found' }); return; }

  const update = pickDefined(req.body, ['name', 'ingredients', 'totalCalories', 'totalNutrients']);

  const meal = await Meal.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!meal) { res.status(404).json({ error: 'Meal not found' }); return; }

  if (totalNutrients !== undefined && totalNutrients.length > 0) {
    const mealName = name ?? existing.name;
    const ingsCount = (ingredients ?? existing.ingredients).length;

    // Remove old favorite if name changed
    if (name !== undefined && name !== existing.name) {
      await FavoriteFood.deleteOne({ foodKey: toKey(existing.name), category: MEAL_CATEGORY });
    }

    await syncMealFavorite(mealName, ingsCount, totalNutrients, 'category');
  }

  invalidateFavoritesCache();
  res.json(meal);
}));

router.delete('/:id', handle('[Meals] Error deleting:', 'Failed to delete meal', async (req: Request, res: Response) => {
  const meal = await Meal.findByIdAndDelete(req.params.id);
  if (meal) {
    await FavoriteFood.deleteOne({ foodKey: toKey(meal.name), category: MEAL_CATEGORY });
  }
  invalidateFavoritesCache();
  res.json({ success: true });
}));

export default router;
