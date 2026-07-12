import { Router, Request, Response } from 'express';
import { Recipe } from '../models/Recipe.js';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { DailyMeal } from '../models/DailyMeal.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const recipes = await Recipe.find().sort({ updatedAt: -1 });
    res.json(recipes);
  } catch (error) {
    console.error('[Recipes] Error listing:', error);
    res.status(500).json({ error: 'Failed to list recipes' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { name, category, ingredients, instructions, url, image, servings, totalCalories, totalNutrients } = req.body;

  if (!name || !ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    res.status(400).json({ error: 'name and at least one ingredient are required' });
    return;
  }

  const servingsNum = Math.max(1, Math.round(servings || 1));

  try {
    const recipe = await Recipe.create({ name, category, ingredients, instructions, url, image, servings: servingsNum, totalCalories, totalNutrients });
    console.log(`[Recipes] Created: "${name}" with ${ingredients.length} ingredients, ${servingsNum} servings`);

    // Also save as favorite under "Receitas" category (per-serving nutrients)
    if (totalNutrients && totalNutrients.length > 0) {
      const foodKey = name.trim().toLowerCase().replace(/\s+/g, '_');
      const quantity = `1 porção`;
      const quantityKey = '1_porcao';

      const perServingNutrients = totalNutrients.map((n: { key: string; label: string; value: number; unit: string; dv: number; percent: number }) => {
        const value = parseFloat((n.value / servingsNum).toFixed(2));
        const percent = n.dv > 0 ? Math.round((value / n.dv) * 100) : 0;
        return { ...n, value, percent };
      });

      await FavoriteFood.findOneAndUpdate(
        { foodKey, category: 'Receitas' },
        {
          foodKey,
          quantityKey,
          food: name,
          quantity,
          source: 'manual',
          category: 'Receitas',
          nutrients: perServingNutrients,
        },
        { upsert: true, new: true }
      );
      console.log(`[Recipes] Saved as favorite: "${name}" (1 porção = 1/${servingsNum} da receita)`);
    }

    res.status(201).json(recipe);
  } catch (error) {
    console.error('[Recipes] Error creating:', error);
    res.status(500).json({ error: 'Failed to create recipe' });
  }
});

router.patch('/:id', async (req: Request, res: Response) => {
  const { category, name, ingredients, instructions, url, image, servings, totalCalories, totalNutrients } = req.body;
  try {
    const update: Record<string, unknown> = {};
    if (category !== undefined) update.category = category;
    if (name !== undefined) update.name = name;
    if (ingredients !== undefined) update.ingredients = ingredients;
    if (instructions !== undefined) update.instructions = instructions;
    if (url !== undefined) update.url = url;
    if (image !== undefined) update.image = image;
    if (servings !== undefined) update.servings = Math.max(1, Math.round(servings || 1));
    if (totalCalories !== undefined) update.totalCalories = totalCalories;
    if (totalNutrients !== undefined) update.totalNutrients = totalNutrients;

    const recipe = await Recipe.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!recipe) { res.status(404).json({ error: 'Recipe not found' }); return; }

    // Update favorite entry and daily meal entries if nutritional data changed
    if (totalNutrients !== undefined && totalNutrients.length > 0) {
      const recipeName = name ?? recipe.name;
      const servingsNum = update.servings as number ?? recipe.servings;
      const foodKey = recipeName.trim().toLowerCase().replace(/\s+/g, '_');
      const perServingNutrients = totalNutrients.map((n: { key: string; label: string; value: number; unit: string; dv: number; percent: number }) => {
        const value = parseFloat((n.value / servingsNum).toFixed(2));
        const percent = n.dv > 0 ? Math.round((value / n.dv) * 100) : 0;
        return { ...n, value, percent };
      });
      await FavoriteFood.findOneAndUpdate(
        { foodKey, category: 'Receitas' },
        { foodKey, quantityKey: '1_porcao', food: recipeName, quantity: '1 porção', source: 'manual', category: 'Receitas', nutrients: perServingNutrients },
        { upsert: true, new: true }
      );
      const dailyResult = await DailyMeal.updateMany(
        { food: recipeName, source: 'receita' },
        { $set: { nutrients: perServingNutrients } }
      );
      if (dailyResult.modifiedCount > 0) {
        console.log(`[Recipes] Propagated nutrients to ${dailyResult.modifiedCount} daily meal entries`);
      }
    }

    console.log(`[Recipes] Updated: ${req.params.id}`);
    res.json(recipe);
  } catch (error) {
    console.error('[Recipes] Error updating:', error);
    res.status(500).json({ error: 'Failed to update recipe' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id);
    if (recipe) {
      const foodKey = recipe.name.trim().toLowerCase().replace(/\s+/g, '_');
      await FavoriteFood.deleteOne({ foodKey, category: 'Receitas' });
    }
    console.log(`[Recipes] Deleted: ${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Recipes] Error deleting:', error);
    res.status(500).json({ error: 'Failed to delete recipe' });
  }
});

export default router;
