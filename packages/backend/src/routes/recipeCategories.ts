import { Router, Request, Response } from 'express';
import { RecipeCategory } from '../models/RecipeCategory.js';

const router = Router();

// GET /api/recipe-categories — categorias criadas pelo usuário (as padrão vivem no frontend)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const categories = await RecipeCategory.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    console.error('[RecipeCategories] Error listing:', error);
    res.status(500).json({ error: 'Failed to list categories' });
  }
});

export default router;
