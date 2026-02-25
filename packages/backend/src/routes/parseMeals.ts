import { Router, Request, Response } from 'express';
import OpenAI from 'openai';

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

interface ParseMealsRequest {
  text: string;
}

interface ParsedItem {
  food: string;
  quantity: string;
}

router.post('/', async (req: Request<{}, {}, ParseMealsRequest>, res: Response) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    res.status(400).json({ error: 'Text is required' });
    return;
  }

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Você é um assistente que interpreta descrições de refeições em português brasileiro.

Dado um texto livre descrevendo o que alguém comeu, extraia cada alimento separadamente com sua quantidade.

Regras:
- Mantenha pratos compostos juntos (ex: "arroz com feijão" é um único item)
- Interprete expressões como "um copo de" (~250ml), "um prato de" (~300g), "uma xícara de" (~240ml), "uma fatia de", "uma unidade de"
- Se a quantidade não for mencionada, retorne quantity como string vazia ""
- Retorne os nomes dos alimentos em português
- Responda APENAS com JSON válido, sem texto adicional

Formato de resposta:
{ "items": [{ "food": "nome do alimento", "quantity": "quantidade" }] }`,
        },
        {
          role: 'user',
          content: text.trim(),
        },
      ],
      temperature: 0.2,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: 'No response from AI' });
      return;
    }

    let parsed: { items: ParsedItem[] };
    try {
      parsed = JSON.parse(content);
    } catch {
      res.status(500).json({ error: 'Failed to parse AI response' });
      return;
    }

    res.json(parsed);
  } catch (error) {
    console.error('[ParseMeals] Error:', error);
    res.status(500).json({ error: 'Failed to parse meals' });
  }
});

export default router;
