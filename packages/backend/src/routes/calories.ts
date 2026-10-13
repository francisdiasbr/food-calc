import { Router, Request, Response } from 'express';
import { getNutritionFromEdamam } from '../services/edamamApi.js';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { NutritionCache } from '../models/NutritionCache.js';
import { calculateScore } from '../utils/nutriScore.js';
import type { FoodNutrition, FoodRecord } from '../models/shared.js';

const router = Router();

interface CalorieRequest {
  food: string;
  quantity?: string;
}

interface Score {
  nutriScore: number;
  nutriScoreGrade?: string | null;
}

router.post('/', async (req: Request<{}, {}, CalorieRequest>, res: Response) => {
  const { food, quantity } = req.body;

  if (!food) {
    res.status(400).json({ error: 'Food is required' });
    return;
  }

  const foodKey = food.trim().toLowerCase();
  const quantityKey = (quantity || '').trim().toLowerCase();

  // Formato único das respostas vindas do banco (favorito ou cache)
  const toResponse = (
    doc: FoodNutrition & Pick<FoodRecord, 'source'>,
    score: Score,
    favorited: boolean,
  ) => ({
    favorited,
    food: doc.food,
    foodKey,
    nutrients: doc.nutrients,
    quantity: doc.quantity,
    quantityKey,
    source: doc.source,
    ...score,
  });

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
        // O favorito sempre devolve nutriScoreGrade, mesmo que null
        return res.json(toResponse(
          favorite,
          { nutriScore: score.nutriScore, nutriScoreGrade: score.nutriScoreGrade ?? null },
          true,
        ));
      }

      const cached = await NutritionCache.findOne({ foodKey, quantityKey }).lean();
      if (cached) {
        console.log(`[Calories] Fonte: cache para "${food}"`);
        // Cache não guarda categoria — cai no IND, mesmo comportamento de antes
        return res.json(toResponse(cached, calculateScore(cached.nutrients), false));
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
    const edamam = await getNutritionFromEdamam(food, quantity || '', foodEN);
    if (edamam.ok) {
      const edamamResult = edamam.data;
      console.log(`[Calories] Fonte: Edamam para "${food}"`);
      try {
        await NutritionCache.findOneAndUpdate(
          { foodKey, quantityKey },
          { food: edamamResult.food, foodKey, nutrients: edamamResult.nutrients, quantity: edamamResult.quantity, quantityKey, source: edamamResult.source },
          { upsert: true }
        );
      } catch {
        // cache save failed, non-blocking
      }
      return res.json({ ...edamamResult, ...calculateScore(edamamResult.nutrients), favorited: false, foodKey, quantityKey });
    }

    // Edamam não encontrou — retorna erro com motivo adequado
    if (edamam.reason === 'rate_limited') {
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
