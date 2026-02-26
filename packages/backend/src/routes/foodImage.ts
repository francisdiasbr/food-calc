import { Router, Request, Response } from 'express';

const router = Router();

async function getWikipediaImage(query: string, lang: string): Promise<string | null> {
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    return data.thumbnail?.source || data.originalimage?.source || null;
  } catch {
    return null;
  }
}

router.post('/', async (req: Request<{}, {}, { food: string }>, res: Response) => {
  const { food } = req.body;

  if (!food) {
    res.status(400).json({ error: 'Food is required' });
    return;
  }

  try {
    console.log(`[FoodImage] Searching image for: "${food}"`);
    const start = Date.now();

    // Try Portuguese Wikipedia first, then English
    let imageUrl = await getWikipediaImage(food, 'pt');
    if (!imageUrl) {
      imageUrl = await getWikipediaImage(food, 'en');
    }

    if (!imageUrl) {
      console.log(`[FoodImage] No image found for "${food}"`);
      res.json({ foodImage: null });
      return;
    }

    console.log(`[FoodImage] Found for "${food}" (${Date.now() - start}ms)`);
    res.json({ foodImage: imageUrl });
  } catch (error) {
    console.error('[FoodImage] Error:', error);
    res.json({ foodImage: null });
  }
});

export default router;
