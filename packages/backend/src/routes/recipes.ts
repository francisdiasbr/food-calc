import { Router, Request, Response } from 'express';
import { Recipe } from '../models/Recipe.js';
import { propagateRecipeToDiary } from '../utils/servings.js';
import { scaleNutrients } from '../utils/nutrients.js';
import { handle } from '../utils/handle.js';
import { pickDefined } from '../utils/pick.js';

const router = Router();

router.get('/', handle('[Recipes] Error listing:', 'Failed to list recipes', async (_req: Request, res: Response) => {
  const recipes = await Recipe.find().sort({ updatedAt: -1 }).lean();
  res.json(recipes);
}));

router.post('/', handle('[Recipes] Error creating:', 'Failed to create recipe', async (req: Request, res: Response) => {
  const { category, image, ingredients, instructions, name, servings, totalCalories, totalNutrients, url } = req.body;

  if (!name || !ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    res.status(400).json({ error: 'name and at least one ingredient are required' });
    return;
  }

  const servingsNum = Math.max(1, Math.round(servings || 1));

  const recipe = await Recipe.create({ category, image, ingredients, instructions, name, servings: servingsNum, totalCalories, totalNutrients, url });

  res.status(201).json(recipe);
}));

router.patch('/:id', handle('[Recipes] Error updating:', 'Failed to update recipe', async (req: Request, res: Response) => {
  const { servings, totalNutrients } = req.body;
  const update = pickDefined(req.body, ['category', 'image', 'ingredients', 'instructions', 'name', 'servings', 'totalCalories', 'totalNutrients', 'url']);
  if (servings !== undefined) update.servings = Math.max(1, Math.round(servings || 1));

  const recipe = await Recipe.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!recipe) { res.status(404).json({ error: 'Recipe not found' }); return; }

  // Propaga os nutrientes por porção para as entradas do diário
  if (totalNutrients !== undefined && totalNutrients.length > 0) {
    const propagated = await propagateRecipeToDiary(recipe.name, scaleNutrients(totalNutrients, 1 / recipe.servings));
    if (propagated > 0) {
      console.log(`[Recipes] Propagated nutrients to ${propagated} daily meal entries`);
    }
  }

  res.json(recipe);
}));

router.delete('/:id', handle('[Recipes] Error deleting:', 'Failed to delete recipe', async (req: Request, res: Response) => {
  await Recipe.findByIdAndDelete(req.params.id);
  res.json({ success: true });
}));

export default router;
