import { Router, Request, Response } from 'express';
import { Meal } from '../models/Meal.js';
import { FavoriteFood } from '../models/FavoriteFood.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const meals = await Meal.find().sort({ updatedAt: -1 });
    res.json(meals);
  } catch (error) {
    console.error('[Meals] Error listing:', error);
    res.status(500).json({ error: 'Failed to list meals' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { name, ingredients, totalCalories, totalNutrients } = req.body;

  if (!name || !ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    res.status(400).json({ error: 'name and at least one ingredient are required' });
    return;
  }

  try {
    const meal = await Meal.create({ name, ingredients, totalCalories, totalNutrients });
    console.log(`[Meals] Created: "${name}" with ${ingredients.length} ingredients`);

    // Also save as favorite under "Refeições" category
    if (totalNutrients && totalNutrients.length > 0) {
      const foodKey = name.trim().toLowerCase().replace(/\s+/g, '_');
      const quantity = `${ingredients.length} ingrediente${ingredients.length !== 1 ? 's' : ''}`;
      const quantityKey = quantity.toLowerCase().replace(/\s+/g, '_');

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
    }

    res.status(201).json(meal);
  } catch (error) {
    console.error('[Meals] Error creating:', error);
    res.status(500).json({ error: 'Failed to create meal' });
  }
});

router.patch('/:id', async (req: Request, res: Response) => {
  const { name, ingredients, totalCalories, totalNutrients } = req.body;
  try {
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
      const newFoodKey = mealName.trim().toLowerCase().replace(/\s+/g, '_');
      const quantity = `${ingsCount} ingrediente${ingsCount !== 1 ? 's' : ''}`;
      const quantityKey = quantity.toLowerCase().replace(/\s+/g, '_');

      // Remove old favorite if name changed
      if (name !== undefined && name !== existing.name) {
        const oldFoodKey = existing.name.trim().toLowerCase().replace(/\s+/g, '_');
        await FavoriteFood.deleteOne({ foodKey: oldFoodKey, category: 'Refeições' });
      }

      await FavoriteFood.findOneAndUpdate(
        { foodKey: newFoodKey, category: 'Refeições' },
        { foodKey: newFoodKey, quantityKey, food: mealName, quantity, source: 'manual', category: 'Refeições', nutrients: totalNutrients },
        { upsert: true, new: true }
      );
    }

    console.log(`[Meals] Updated: ${req.params.id}`);
    res.json(meal);
  } catch (error) {
    console.error('[Meals] Error updating:', error);
    res.status(500).json({ error: 'Failed to update meal' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const meal = await Meal.findByIdAndDelete(req.params.id);
    if (meal) {
      const foodKey = meal.name.trim().toLowerCase().replace(/\s+/g, '_');
      await FavoriteFood.deleteOne({ foodKey, category: 'Refeições' });
    }
    console.log(`[Meals] Deleted: ${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Meals] Error deleting:', error);
    res.status(500).json({ error: 'Failed to delete meal' });
  }
});

export default router;
