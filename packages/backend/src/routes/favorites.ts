import { Router, Request, Response } from 'express';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { calculateScore } from '../utils/nutriScore.js';

const router = Router();

const PROJECTION = {
  food: 1, quantity: 1, nutrients: 1, source: 1, category: 1,
  foodImage: 1, foodEN: 1, brand: 1, composition: 1,
  foodKey: 1, quantityKey: 1, nutriScore: 1, nutriScoreGrade: 1,
};

let cache: unknown[] | null = null;

async function loadCache() {
  cache = await FavoriteFood.find({}, PROJECTION).lean();
}

// Pre-warm cache on module load (non-blocking)
loadCache().catch(() => {});

interface FavoriteRequest {
  food: string;
  quantity: string;
  source?: string;
  category?: string;
  image?: string;
  foodImage?: string;
  foodEN?: string;
  foodKey?: string;
  quantityKey?: string;
  composition?: string;
  brand?: string;
  nutrients: Array<{
    key: string;
    label: string;
    value: number;
    unit: string;
    dv: number;
    percent: number;
  }>;
}

interface DeleteRequest {
  foodKey?: string;
  quantityKey?: string;
}

router.get('/', async (_req: Request, res: Response) => {
  try {
    if (!cache) await loadCache();
    res.json(cache);
  } catch (error) {
    console.error('[Favorites] Error listing:', error);
    res.status(500).json({ error: 'Failed to list favorites' });
  }
});

router.post('/', async (req: Request<{}, {}, FavoriteRequest>, res: Response) => {
  const { food, quantity, source, category, image, foodImage, foodEN, nutrients, composition, brand } = req.body;

  if (!food || !nutrients) {
    res.status(400).json({ error: 'food and nutrients are required' });
    return;
  }

  const foodKey = req.body.foodKey || food.trim().toLowerCase();
  const quantityKey = req.body.quantityKey ?? (quantity || '').trim().toLowerCase();

  try {
    // Only include fields that are actually provided, so we don't overwrite
    // existing values (e.g. foodImage populated by /populate-food-images skill)
    const { nutriScore, nutriScoreGrade } = calculateScore(nutrients, category, quantity);
    const updateFields: Record<string, unknown> = { foodKey, quantityKey, food, quantity, source, nutrients, nutriScore, nutriScoreGrade: nutriScoreGrade ?? null };
    if (category) updateFields.category = category;
    if (image) updateFields.image = image;
    if (foodImage) updateFields.foodImage = foodImage;
    if (foodEN) updateFields.foodEN = foodEN;
    if (composition) updateFields.composition = composition;
    if (brand) updateFields.brand = brand;

    const saved = await FavoriteFood.findOneAndUpdate(
      { foodKey, quantityKey },
      updateFields,
      { upsert: true, new: true }
    );

    cache = null;
    console.log(`[Favorites] Saved: "${food}" (${quantity})`);
    res.json(saved);
  } catch (error) {
    console.error('[Favorites] Error saving:', error);
    res.status(500).json({ error: 'Failed to save favorite' });
  }
});

router.patch('/', async (req: Request<{}, {}, { foodKey: string; quantityKey?: string; food?: string; category?: string; foodImage?: string; foodEN?: string; composition?: string; brand?: string; nutrients?: FavoriteRequest['nutrients'] }>, res: Response) => {
  const { foodKey, quantityKey, food, category, foodImage, foodEN, composition, brand, nutrients } = req.body;

  if (!foodKey || (!food && !category && !foodImage && !foodEN && !composition && !brand && !nutrients)) {
    res.status(400).json({ error: 'foodKey and at least one field to update are required' });
    return;
  }

  const update: Record<string, unknown> = {};
  if (food) update.food = food;
  if (category) update.category = category;
  if (foodImage) update.foodImage = foodImage;
  if (foodEN) update.foodEN = foodEN;
  if (composition) update.composition = composition;
  if (brand !== undefined) update.brand = brand || null;
  if (nutrients) update.nutrients = nutrients;

  try {
    if (category || nutrients) {
      const existing = await FavoriteFood.findOne({ foodKey, quantityKey });
      if (existing) {
        const effectiveNutrients = nutrients ?? existing.nutrients;
        const effectiveCategory = category ?? existing.category;
        const { nutriScore, nutriScoreGrade } = calculateScore(effectiveNutrients, effectiveCategory, existing.quantity);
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
    console.log(`[Favorites] Updated: "${foodKey}"${food ? ` → "${food}"` : ''}${nutrients ? ' (nutrients)' : ''}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Favorites] Error updating:', error);
    res.status(500).json({ error: 'Failed to update favorite' });
  }
});

router.delete('/', async (req: Request<{}, {}, DeleteRequest>, res: Response) => {
  const { foodKey, quantityKey } = req.body;

  if (!foodKey) {
    res.status(400).json({ error: 'foodKey is required' });
    return;
  }

  try {
    await FavoriteFood.deleteOne({ foodKey, quantityKey });
    cache = null;
    console.log(`[Favorites] Removed: "${foodKey}" (${quantityKey})`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Favorites] Error removing:', error);
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

export default router;
