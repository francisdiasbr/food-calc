import { Router, Request, Response } from 'express';
import { Recipe } from '../models/Recipe.js';
import { propagateRecipeToDiary, scaleNutrients } from '../utils/servings.js';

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

    // Propaga os nutrientes por porção para as entradas do diário
    if (totalNutrients !== undefined && totalNutrients.length > 0) {
      const propagated = await propagateRecipeToDiary(recipe.name, scaleNutrients(totalNutrients, 1 / recipe.servings));
      if (propagated > 0) {
        console.log(`[Recipes] Propagated nutrients to ${propagated} daily meal entries`);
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
    await Recipe.findByIdAndDelete(req.params.id);
    console.log(`[Recipes] Deleted: ${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Recipes] Error deleting:', error);
    res.status(500).json({ error: 'Failed to delete recipe' });
  }
});

export default router;
