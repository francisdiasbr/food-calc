import { Router, Request, Response } from 'express';
import { getNutritionFromEdamam, lastFailReason } from '../services/edamamApi.js';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { NutritionCache } from '../models/NutritionCache.js';
import { calculateScore } from '../utils/nutriScore.js';

const router = Router();

interface CalorieRequest {
  food: string;
  quantity?: string;
}

router.post('/', async (req: Request<{}, {}, CalorieRequest>, res: Response) => {
  const { food, quantity } = req.body;

  if (!food) {
    res.status(400).json({ error: 'Food is required' });
    return;
  }

  const foodKey = food.trim().toLowerCase();
  const quantityKey = (quantity || '').trim().toLowerCase();

  try {
    // 0. Checa cache no MongoDB (favoritos primeiro, depois cache geral)
    try {
      // Sem as imagens: foodImage pode ter ~1 MB de base64 e não entra na resposta
      const favorite = await FavoriteFood.findOne({ foodKey, quantityKey }, { image: 0, foodImage: 0 }).lean();
      if (favorite) {
        console.log(`[Calories] Fonte: cache (favorito) para "${food}"`);
        // O favorito é a única fonte que conhece a categoria — usa o score gravado
        // quando existe, senão recalcula com a categoria em mãos.
        const score = favorite.nutriScore != null
          ? { nutriScore: favorite.nutriScore, nutriScoreGrade: favorite.nutriScoreGrade ?? null }
          : calculateScore(favorite.nutrients, favorite.category, favorite.quantity);
        return res.json({
          food: favorite.food,
          quantity: favorite.quantity,
          source: favorite.source,
          nutrients: favorite.nutrients,
          nutriScore: score.nutriScore,
          nutriScoreGrade: score.nutriScoreGrade ?? null,
          favorited: true,
          foodKey,
          quantityKey,
        });
      }

      const cached = await NutritionCache.findOne({ foodKey, quantityKey }).lean();
      if (cached) {
        console.log(`[Calories] Fonte: cache para "${food}"`);
        return res.json({
          food: cached.food,
          quantity: cached.quantity,
          source: cached.source,
          nutrients: cached.nutrients,
          // Cache não guarda categoria — cai no IND, mesmo comportamento de antes
          ...calculateScore(cached.nutrients),
          favorited: false,
          foodKey,
          quantityKey,
        });
      }
    } catch {
      // MongoDB not connected, skip cache
    }

    // 1. Busca tradução existente (de qualquer doc com mesmo foodKey)
    let foodEN: string | undefined;
    try {
      const anyDoc = await FavoriteFood.findOne({ foodKey, foodEN: { $exists: true, $ne: '' } }, { foodEN: 1 }).lean();
      if (anyDoc?.foodEN) {
        foodEN = anyDoc.foodEN;
      } else {
        const anyCached = await NutritionCache.findOne({ foodKey, foodEN: { $exists: true, $ne: '' } }, { foodEN: 1 }).lean();
        if (anyCached?.foodEN) foodEN = anyCached.foodEN;
      }
    } catch {
      // skip
    }

    // 2. Busca da API Edamam
    const edamamResult = await getNutritionFromEdamam(food, quantity || '', foodEN);
    if (edamamResult) {
      console.log(`[Calories] Fonte: Edamam para "${food}"`);
      try {
        await NutritionCache.findOneAndUpdate(
          { foodKey, quantityKey },
          { foodKey, quantityKey, food: edamamResult.food, quantity: edamamResult.quantity, source: edamamResult.source, nutrients: edamamResult.nutrients },
          { upsert: true }
        );
      } catch {
        // cache save failed, non-blocking
      }
      return res.json({ ...edamamResult, ...calculateScore(edamamResult.nutrients), favorited: false, foodKey, quantityKey });
    }

    // Edamam não encontrou — retorna erro com motivo adequado
    if (lastFailReason === 'rate_limited') {
      res.status(429).json({ error: 'Limite de buscas atingido. Tente novamente em alguns minutos.' });
    } else {
      res.status(404).json({ error: `Alimento "${food}" não encontrado. Tente buscar em inglês ou com outra grafia.` });
    }
  } catch (error: any) {
    console.error('[Calories] Error:', error?.message);
    res.status(500).json({ error: 'Failed to calculate calories' });
  }
});

export default router;
