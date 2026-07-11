import { Router, Request, Response } from 'express';
import { RecipeCategory } from '../models/RecipeCategory.js';
import { Recipe } from '../models/Recipe.js';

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

router.post('/', async (req: Request, res: Response) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const group = req.body.group === 'mundo' ? 'mundo' : 'outras';

  if (!name) {
    res.status(400).json({ error: 'name is required' });
    return;
  }

  try {
    const existing = await RecipeCategory.findOne({ name });
    if (existing) {
      res.status(409).json({ error: 'Já existe uma categoria com esse nome.' });
      return;
    }

    const category = await RecipeCategory.create({ name, group });
    console.log(`[RecipeCategories] Created: ${name} (${group})`);
    res.status(201).json(category);
  } catch (error) {
    console.error('[RecipeCategories] Error creating:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// DELETE — só quando vazia, para não deixar receitas apontando para categoria inexistente
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const category = await RecipeCategory.findById(req.params.id);
    if (!category) {
      res.status(404).json({ error: 'Categoria não encontrada.' });
      return;
    }

    const inUse = await Recipe.countDocuments({ category: category.name });
    if (inUse > 0) {
      res.status(409).json({
        error: `A categoria tem ${inUse} receita${inUse !== 1 ? 's' : ''}. Mova-as antes de excluir.`,
      });
      return;
    }

    await category.deleteOne();
    console.log(`[RecipeCategories] Deleted: ${category.name}`);
    res.json({ ok: true });
  } catch (error) {
    console.error('[RecipeCategories] Error deleting:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

export default router;
