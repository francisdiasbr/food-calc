import { Router, Request, Response } from 'express';
import { Meal } from '../models/Meal.js';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { toKey } from '../utils/keys.js';
import { invalidateFavoritesCache } from './favorites.js';
import { handle } from '../utils/handle.js';

const router = Router();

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
  console.log(`[Meals] Created: "${name}" with ${ingredients.length} ingredients`);

  // Also save as favorite under "Refeições" category
  if (totalNutrients && totalNutrients.length > 0) {
    const foodKey = toKey(name);
    const quantity = `${ingredients.length} ingrediente${ingredients.length !== 1 ? 's' : ''}`;
    const quantityKey = toKey(quantity);

    await FavoriteFood.findOneAndUpdate(
      { foodKey, quantityKey },
      {
        foodKey,
        quantityKey,
        food: name,
        quantity,
        source: 'manual',
        category: 'Refeições',
        nutrients: totalNutrients,
      },
      { upsert: true, new: true }
    );
    console.log(`[Meals] Saved as favorite: "${name}"`);
    invalidateFavoritesCache();
  }

  res.status(201).json(meal);
}));

router.patch('/:id', handle('[Meals] Error updating:', 'Failed to update meal', async (req: Request, res: Response) => {
  const { name, ingredients, totalCalories, totalNutrients } = req.body;
  const existing = await Meal.findById(req.params.id);
  if (!existing) { res.status(404).json({ error: 'Meal not found' }); return; }

  const update: Record<string, unknown> = {};
  if (name !== undefined) update.name = name;
  if (ingredients !== undefined) update.ingredients = ingredients;
  if (totalCalories !== undefined) update.totalCalories = totalCalories;
  if (totalNutrients !== undefined) update.totalNutrients = totalNutrients;

  const meal = await Meal.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!meal) { res.status(404).json({ error: 'Meal not found' }); return; }

  if (totalNutrients !== undefined && totalNutrients.length > 0) {
    const mealName = name ?? existing.name;
    const ingsCount = (ingredients ?? existing.ingredients).length;
    const newFoodKey = toKey(mealName);
    const quantity = `${ingsCount} ingrediente${ingsCount !== 1 ? 's' : ''}`;
    const quantityKey = toKey(quantity);

    // Remove old favorite if name changed
    if (name !== undefined && name !== existing.name) {
      const oldFoodKey = toKey(existing.name);
      await FavoriteFood.deleteOne({ foodKey: oldFoodKey, category: 'Refeições' });
    }

    await FavoriteFood.findOneAndUpdate(
      { foodKey: newFoodKey, category: 'Refeições' },
      { foodKey: newFoodKey, quantityKey, food: mealName, quantity, source: 'manual', category: 'Refeições', nutrients: totalNutrients },
      { upsert: true, new: true }
    );
  }

  invalidateFavoritesCache();
  console.log(`[Meals] Updated: ${req.params.id}`);
  res.json(meal);
}));

router.delete('/:id', handle('[Meals] Error deleting:', 'Failed to delete meal', async (req: Request, res: Response) => {
  const meal = await Meal.findByIdAndDelete(req.params.id);
  if (meal) {
    const foodKey = toKey(meal.name);
    await FavoriteFood.deleteOne({ foodKey, category: 'Refeições' });
  }
  invalidateFavoritesCache();
  console.log(`[Meals] Deleted: ${req.params.id}`);
  res.json({ success: true });
}));

export default router;
