import { Router, Request, Response } from 'express';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { calculateScore } from '../utils/nutriScore.js';
import { toKey } from '../utils/keys.js';
import type { Nutrient } from '../models/shared.js';
import { propagateFavorite } from '../services/propagate.js';
import { handle } from '../utils/handle.js';

const router = Router();

// foodImage fica de fora: 75 itens guardam base64 (~110 MB no total).
// A imagem é carregada sob demanda por GET /image ao abrir o detalhe.
const PROJECTION = {
  brand: 1,
  category: 1,
  composition: 1,
  createdAt: 1, // ordena a visão "Recentes" na aba Alimentos
  food: 1,
  foodEN: 1,
  foodKey: 1,
  nutriScore: 1,
  nutriScoreGrade: 1,
  nutrients: 1,
  quantity: 1,
  quantityKey: 1,
  source: 1,
};

let cache: unknown[] | null = null;

// Para quem grava FavoriteFood fora deste arquivo (ex.: meals.ts)
export function invalidateFavoritesCache() {
  cache = null;
}

async function loadCache() {
  cache = await FavoriteFood.find({}, PROJECTION).lean();
}

// Pre-warm cache on module load (non-blocking)
loadCache().catch(() => {});

interface FavoriteRequest {
  brand?: string;
  category?: string;
  composition?: string;
  food: string;
  foodEN?: string;
  foodImage?: string;
  foodKey?: string;
  image?: string;
  nutrients: Nutrient[];
  quantity: string;
  quantityKey?: string;
  source?: string;
}

// Identifica um favorito; usado na query de /image e no body de DELETE e /propagate
interface KeyRequest {
  foodKey?: string;
  quantityKey?: string;
}

router.get('/', handle('[Favorites] Error listing:', 'Failed to list favorites', async (_req: Request, res: Response) => {
  if (!cache) await loadCache();
  res.json(cache);
}));

router.get('/image', handle('[Favorites] Error loading image:', 'Failed to load image', async (req: Request<{}, {}, {}, KeyRequest>, res: Response) => {
  const { foodKey, quantityKey } = req.query;

  if (!foodKey) {
    res.status(400).json({ error: 'foodKey is required' });
    return;
  }

  const fav = await FavoriteFood.findOne({ foodKey, quantityKey }, { foodImage: 1 }).lean();
  if (!fav) {
    res.status(404).json({ error: 'Favorite not found' });
    return;
  }
  res.json({ foodImage: fav.foodImage ?? null });
}));

router.post('/', handle('[Favorites] Error saving:', 'Failed to save favorite', async (req: Request<{}, {}, FavoriteRequest>, res: Response) => {
  const { brand, category, composition, food, foodEN, foodImage, image, nutrients, quantity, source } = req.body;

  if (!food || !nutrients) {
    res.status(400).json({ error: 'food and nutrients are required' });
    return;
  }

  const foodKey = req.body.foodKey || food.trim().toLowerCase();
  const quantityKey = req.body.quantityKey ?? (quantity || '').trim().toLowerCase();

  // Only include fields that are actually provided, so we don't overwrite
  // existing values (e.g. foodImage populated by /populate-food-images skill)
  const { nutriScore, nutriScoreGrade } = calculateScore(nutrients, category, quantity);
  const updateFields: Record<string, unknown> = { food, foodKey, nutriScore, nutriScoreGrade: nutriScoreGrade ?? null, nutrients, quantity, quantityKey, source };
  if (brand) updateFields.brand = brand;
  if (category) updateFields.category = category;
  if (composition) updateFields.composition = composition;
  if (foodEN) updateFields.foodEN = foodEN;
  if (foodImage) updateFields.foodImage = foodImage;
  if (image) updateFields.image = image;

  const saved = await FavoriteFood.findOneAndUpdate(
    { foodKey, quantityKey },
    updateFields,
    { upsert: true, new: true }
  );

  cache = null;
  res.json(saved);
}));

router.patch('/', handle('[Favorites] Error updating:', 'Failed to update favorite', async (req: Request<{}, {}, Partial<FavoriteRequest> & { foodKey: string; newQuantityKey?: string }>, res: Response) => {
  const { brand, category, composition, food, foodEN, foodImage, foodKey, newQuantityKey, nutrients, quantity, quantityKey } = req.body;

  if (!foodKey || (!food && !category && !foodImage && !foodEN && !composition && brand === undefined && !nutrients && !quantity)) {
    res.status(400).json({ error: 'foodKey and at least one field to update are required' });
    return;
  }

  const update: Record<string, unknown> = {};
  if (brand !== undefined) update.brand = brand || null;
  if (category) update.category = category;
  if (composition) update.composition = composition;
  if (food) update.food = food;
  if (foodEN) update.foodEN = foodEN;
  if (foodImage) update.foodImage = foodImage;
  if (nutrients) update.nutrients = nutrients;

  // Trocar a quantidade muda a chave do registro; feito aqui, no mesmo documento,
  // preserva imagem, composição e tradução (antes o front apagava e recriava).
  if (quantity) {
    const nextKey = newQuantityKey ?? toKey(quantity);
    if (nextKey !== quantityKey && await FavoriteFood.exists({ foodKey, quantityKey: nextKey })) {
      res.status(409).json({ error: 'Já existe este alimento com essa quantidade.' });
      return;
    }
    update.quantity = quantity;
    update.quantityKey = nextKey;
  }

  if (category || nutrients || quantity) {
    const existing = await FavoriteFood.findOne({ foodKey, quantityKey });
    if (existing) {
      const effectiveNutrients = nutrients ?? existing.nutrients;
      const effectiveCategory = category ?? existing.category;
      const { nutriScore, nutriScoreGrade } = calculateScore(effectiveNutrients, effectiveCategory, quantity ?? existing.quantity);
      update.nutriScore = nutriScore;
      update.nutriScoreGrade = nutriScoreGrade ?? null;
    }
  }

  const updated = await FavoriteFood.findOneAndUpdate(
    { foodKey, quantityKey },
    update,
    { new: true }
  );

  if (!updated) {
    res.status(404).json({ error: 'Favorite not found' });
    return;
  }

  cache = null;
  res.json({ success: true, nutriScore: updated.nutriScore, nutriScoreGrade: updated.nutriScoreGrade ?? null });
}));

router.delete('/', handle('[Favorites] Error removing:', 'Failed to remove favorite', async (req: Request<{}, {}, KeyRequest>, res: Response) => {
  const { foodKey, quantityKey } = req.body;

  if (!foodKey) {
    res.status(400).json({ error: 'foodKey is required' });
    return;
  }

  await FavoriteFood.deleteOne({ foodKey, quantityKey });
  cache = null;
  res.json({ success: true });
}));

router.post('/propagate', handle('[Favorites] Error propagating:', 'Failed to propagate nutrients', async (req: Request<{}, {}, KeyRequest>, res: Response) => {
  const { foodKey, quantityKey } = req.body;

  if (!foodKey || !quantityKey) {
    res.status(400).json({ error: 'foodKey and quantityKey are required' });
    return;
  }

  const fav = await FavoriteFood.findOne({ foodKey, quantityKey }).lean();
  if (!fav) {
    res.status(404).json({ error: 'Favorite not found' });
    return;
  }

  const { dailyMealsUpdated, recipesUpdated, mealsUpdated } = await propagateFavorite(fav);

  cache = null;
  console.log(`[Favorites] Propagated "${fav.food}": ${dailyMealsUpdated} daily, ${recipesUpdated} recipes, ${mealsUpdated} meals`);
  res.json({ dailyMealsUpdated, recipesUpdated, mealsUpdated });
}));

export default router;
