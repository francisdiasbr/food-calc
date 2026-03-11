import { Router, Request, Response } from 'express';
import { Recipe } from '../models/Recipe.js';
import { FavoriteFood } from '../models/FavoriteFood.js';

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
  const { name, ingredients, instructions, totalCalories, totalNutrients } = req.body;

  if (!name || !ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    res.status(400).json({ error: 'name and at least one ingredient are required' });
    return;
  }

  try {
    const recipe = await Recipe.create({ name, ingredients, instructions, totalCalories, totalNutrients });
    console.log(`[Recipes] Created: "${name}" with ${ingredients.length} ingredients`);

    // Also save as favorite under "Receitas" category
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
          category: 'Receitas',
          nutrients: totalNutrients,
        },
        { upsert: true, new: true }
      );
      console.log(`[Recipes] Saved as favorite: "${name}"`);
    }

    res.status(201).json(recipe);
  } catch (error) {
    console.error('[Recipes] Error creating:', error);
    res.status(500).json({ error: 'Failed to create recipe' });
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
