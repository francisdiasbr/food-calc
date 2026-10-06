import { Router, Request, Response } from 'express';
import { RecipeCategory } from '../models/RecipeCategory.js';
import { handle } from '../utils/handle.js';

const router = Router();

// GET /api/recipe-categories — categorias criadas pelo usuário (as padrão vivem no frontend)
router.get('/', handle('[RecipeCategories] Error listing:', 'Failed to list categories', async (_req: Request, res: Response) => {
  const categories = await RecipeCategory.find().sort({ name: 1 });
  res.json(categories);
}));

export default router;
