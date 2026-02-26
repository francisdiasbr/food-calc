import { Router, Request, Response } from 'express';
import OpenAI from 'openai';

const router = Router();

let openai: OpenAI;
function getOpenAI() {
  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
}

const CATEGORIES = [
  'Frutas', 'Vegetais', 'Grãos', 'Proteínas', 'Laticínios',
  'Industrializado', 'Bebidas', 'Doces', 'Gorduras', 'Outros',
];

router.post('/', async (req: Request<{}, {}, { food: string }>, res: Response) => {
  const { food } = req.body;

  if (!food) {
    res.status(400).json({ error: 'Food is required' });
    return;
  }

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Classifique o alimento em UMA das categorias: ${CATEGORIES.join(', ')}. Responda APENAS com o nome exato da categoria, nada mais.`,
        },
        { role: 'user', content: food },
      ],
      temperature: 0,
      max_tokens: 20,
    });

    const raw = completion.choices[0]?.message?.content?.trim() || 'Outros';
    const category = CATEGORIES.includes(raw) ? raw : 'Outros';

    res.json({ category });
  } catch (error) {
    console.error('[Categorize] Erro:', error);
    res.json({ category: 'Outros' });
  }
});

export default router;
