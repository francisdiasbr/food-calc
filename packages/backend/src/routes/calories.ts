import { Router, Request, Response } from 'express';
import OpenAI from 'openai';
import { getNutritionFromEdamam } from '../services/edamamApi.js';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { NutritionCache } from '../models/NutritionCache.js';

const router = Router();

let openai: OpenAI;
function getOpenAI() {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openai;
}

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
      const favorite = await FavoriteFood.findOne({ foodKey, quantityKey });
      if (favorite) {
        console.log(`[Calories] Fonte: cache (favorito) para "${food}"`);
        return res.json({
          food: favorite.food,
          quantity: favorite.quantity,
          source: favorite.source,
          nutrients: favorite.nutrients,
          favorited: true,
          foodKey,
          quantityKey,
        });
      }

      const cached = await NutritionCache.findOne({ foodKey, quantityKey });
      if (cached) {
        console.log(`[Calories] Fonte: cache para "${food}"`);
        return res.json({
          food: cached.food,
          quantity: cached.quantity,
          source: cached.source,
          nutrients: cached.nutrients,
          favorited: false,
          foodKey,
          quantityKey,
        });
      }
    } catch {
      // MongoDB not connected, skip cache
    }

    // 1. Tenta buscar da API Edamam
    const edamamResult = await getNutritionFromEdamam(food, quantity || '');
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
      return res.json({ ...edamamResult, favorited: false, foodKey, quantityKey });
    }

    // 2. Fallback para OpenAI se Edamam não encontrar
    console.log(`[Calories] Fonte: OpenAI para "${food}"`);
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a nutritionist assistant. When given a food and quantity, provide accurate nutritional information as a JSON array of nutrients. Each nutrient has: key (identifier), label (display name), value (numeric), unit, dv (daily value, 0 if none), percent (% of DV).

Always respond with this exact JSON structure (only valid JSON, no additional text):
{
  "nutrients": [
    { "key": "calories", "label": "Calorias", "value": 0, "unit": "kcal", "dv": 2000, "percent": 0 },
    { "key": "water", "label": "Água", "value": 0, "unit": "g", "dv": 0, "percent": 0 },
    { "key": "protein", "label": "Proteína", "value": 0, "unit": "g", "dv": 50, "percent": 0 },
    { "key": "carbs", "label": "Carboidratos", "value": 0, "unit": "g", "dv": 300, "percent": 0 },
    { "key": "netCarbs", "label": "Carboidratos Líquidos", "value": 0, "unit": "g", "dv": 0, "percent": 0 },
    { "key": "fiber", "label": "Fibra Alimentar", "value": 0, "unit": "g", "dv": 25, "percent": 0 },
    { "key": "sugar", "label": "Açúcares", "value": 0, "unit": "g", "dv": 50, "percent": 0 },
    { "key": "addedSugar", "label": "Açúcar Adicionado", "value": 0, "unit": "g", "dv": 50, "percent": 0 },
    { "key": "sugarAlcohol", "label": "Álcool de Açúcar", "value": 0, "unit": "g", "dv": 0, "percent": 0 },
    { "key": "fat", "label": "Gordura Total", "value": 0, "unit": "g", "dv": 65, "percent": 0 },
    { "key": "saturatedFat", "label": "Gordura Saturada", "value": 0, "unit": "g", "dv": 20, "percent": 0 },
    { "key": "transFat", "label": "Gordura Trans", "value": 0, "unit": "g", "dv": 0, "percent": 0 },
    { "key": "monoFat", "label": "Gordura Monoinsaturada", "value": 0, "unit": "g", "dv": 0, "percent": 0 },
    { "key": "polyFat", "label": "Gordura Poli-insaturada", "value": 0, "unit": "g", "dv": 0, "percent": 0 },
    { "key": "cholesterol", "label": "Colesterol", "value": 0, "unit": "mg", "dv": 300, "percent": 0 },
    { "key": "sodium", "label": "Sódio", "value": 0, "unit": "mg", "dv": 2300, "percent": 0 },
    { "key": "vitaminA", "label": "Vitamina A", "value": 0, "unit": "mcg", "dv": 900, "percent": 0 },
    { "key": "vitaminB1", "label": "Vitamina B1 (Tiamina)", "value": 0, "unit": "mg", "dv": 1.2, "percent": 0 },
    { "key": "vitaminB2", "label": "Vitamina B2 (Riboflavina)", "value": 0, "unit": "mg", "dv": 1.3, "percent": 0 },
    { "key": "vitaminB3", "label": "Vitamina B3 (Niacina)", "value": 0, "unit": "mg", "dv": 16, "percent": 0 },
    { "key": "vitaminB6", "label": "Vitamina B6", "value": 0, "unit": "mg", "dv": 1.7, "percent": 0 },
    { "key": "vitaminB12", "label": "Vitamina B12", "value": 0, "unit": "mcg", "dv": 2.4, "percent": 0 },
    { "key": "vitaminC", "label": "Vitamina C", "value": 0, "unit": "mg", "dv": 90, "percent": 0 },
    { "key": "vitaminD", "label": "Vitamina D", "value": 0, "unit": "mcg", "dv": 20, "percent": 0 },
    { "key": "vitaminE", "label": "Vitamina E", "value": 0, "unit": "mg", "dv": 15, "percent": 0 },
    { "key": "vitaminK", "label": "Vitamina K", "value": 0, "unit": "mcg", "dv": 120, "percent": 0 },
    { "key": "folate", "label": "Folato", "value": 0, "unit": "mcg", "dv": 400, "percent": 0 },
    { "key": "folateFood", "label": "Folato (Alimentos)", "value": 0, "unit": "mcg", "dv": 0, "percent": 0 },
    { "key": "folicAcid", "label": "Ácido Fólico", "value": 0, "unit": "mcg", "dv": 0, "percent": 0 },
    { "key": "calcium", "label": "Cálcio", "value": 0, "unit": "mg", "dv": 1000, "percent": 0 },
    { "key": "iron", "label": "Ferro", "value": 0, "unit": "mg", "dv": 18, "percent": 0 },
    { "key": "magnesium", "label": "Magnésio", "value": 0, "unit": "mg", "dv": 400, "percent": 0 },
    { "key": "phosphorus", "label": "Fósforo", "value": 0, "unit": "mg", "dv": 1250, "percent": 0 },
    { "key": "potassium", "label": "Potássio", "value": 0, "unit": "mg", "dv": 3500, "percent": 0 },
    { "key": "zinc", "label": "Zinco", "value": 0, "unit": "mg", "dv": 11, "percent": 0 },
    { "key": "copper", "label": "Cobre", "value": 0, "unit": "mg", "dv": 0.9, "percent": 0 },
    { "key": "manganese", "label": "Manganês", "value": 0, "unit": "mg", "dv": 2.3, "percent": 0 },
    { "key": "selenium", "label": "Selênio", "value": 0, "unit": "mcg", "dv": 55, "percent": 0 }
  ]
}

Replace all 0 values with the actual nutritional data. The "value" field must be a pure number (no units). Calculate "percent" as Math.round((value / dv) * 100), or 0 if dv is 0. Only respond with valid JSON.`,
        },
        {
          role: 'user',
          content: quantity
            ? `Food: ${food}, Quantity: ${quantity}`
            : `Food: ${food} (use a standard serving size)`,
        },
      ],
      temperature: 0.3,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: 'No response from AI' });
      return;
    }

    let nutritionData: { nutrients: unknown };
    try {
      nutritionData = JSON.parse(content);
    } catch {
      res.status(500).json({ error: 'Failed to parse AI response' });
      return;
    }

    const openaiResponse = {
      food,
      quantity: quantity || '1 porção padrão',
      source: 'openai' as const,
      nutrients: nutritionData.nutrients as Array<{ key: string; label: string; value: number; unit: string; dv: number; percent: number }>,
    };

    try {
      await NutritionCache.findOneAndUpdate(
        { foodKey, quantityKey },
        { foodKey, quantityKey, ...openaiResponse },
        { upsert: true }
      );
    } catch {
      // cache save failed, non-blocking
    }

    res.json({ ...openaiResponse, favorited: false, foodKey, quantityKey });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to calculate calories' });
  }
});

export default router;
