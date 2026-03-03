import { Router, Request, Response } from 'express';

const router = Router();

interface ParseMealsRequest {
  text: string;
}

interface ParsedItem {
  food: string;
  quantity: string;
}

/**
 * Expressões PT-BR de quantidade → valor padrão.
 */
const QUANTITY_EXPRESSIONS: [RegExp, string][] = [
  [/\bum copo de\b/i, '250ml'],
  [/\bum copo\b/i, '250ml'],
  [/\buma xícara de\b/i, '240ml'],
  [/\buma xicara de\b/i, '240ml'],
  [/\bum prato de\b/i, '300g'],
  [/\bum prato\b/i, '300g'],
  [/\buma fatia de\b/i, '1 fatia'],
  [/\buma colher de sopa de\b/i, '1 colher de sopa'],
  [/\buma colher de\b/i, '1 colher de sopa'],
  [/\buma unidade de\b/i, '1 unidade'],
  [/\buma porção de\b/i, '1 porção'],
  [/\bum pedaço de\b/i, '1 pedaço'],
  [/\bum punhado de\b/i, '30g'],
];

/**
 * Tenta extrair quantidade numérica do início do texto.
 * Ex: "200g arroz" → { quantity: "200g", food: "arroz" }
 * Ex: "2 bananas" → { quantity: "2 unidades", food: "bananas" }
 */
function extractQuantityAndFood(text: string): ParsedItem {
  const trimmed = text.trim();

  // Tenta expressões PT-BR primeiro (ex: "um copo de suco")
  for (const [pattern, qty] of QUANTITY_EXPRESSIONS) {
    if (pattern.test(trimmed)) {
      const food = trimmed.replace(pattern, '').trim();
      if (food) return { food, quantity: qty };
    }
  }

  // Tenta padrão "número + unidade + alimento" (ex: "200g arroz", "2 fatias de pão")
  const qtyMatch = trimmed.match(/^(\d+[\.,]?\d*)\s*(g|kg|ml|l|unidade|unidades|un|fatia|fatias|colher|colheres|xícara|xícaras|pedaço|pedaços|porção|porções)?\s*(de\s+)?(.+)/i);
  if (qtyMatch) {
    const num = qtyMatch[1];
    const unit = qtyMatch[2] || '';
    const food = qtyMatch[4].trim();
    if (food) {
      const quantity = unit ? `${num}${unit}` : `${num} unidade${num === '1' ? '' : 's'}`;
      return { food, quantity };
    }
  }

  // Sem quantidade detectada
  return { food: trimmed, quantity: '' };
}

/**
 * Parsing local de texto livre de refeição.
 * Divide por vírgula, " e ", quebras de linha, ponto e vírgula.
 */
function parseMealText(text: string): ParsedItem[] {
  // Normaliza quebras de linha e separadores
  const normalized = text
    .replace(/\n+/g, ', ')
    .replace(/;/g, ', ');

  // Divide por vírgula e " e " (mas não "e" dentro de palavras)
  const parts = normalized
    .split(/,/)
    .flatMap(part => part.split(/\s+e\s+/))
    .map(s => s.trim())
    .filter(s => s.length > 0);

  return parts.map(extractQuantityAndFood);
}

router.post('/', async (req: Request<{}, {}, ParseMealsRequest>, res: Response) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    res.status(400).json({ error: 'Text is required' });
    return;
  }

  try {
    const items = parseMealText(text.trim());
    res.json({ items });
  } catch (error) {
    console.error('[ParseMeals] Error:', error);
    res.status(500).json({ error: 'Failed to parse meals' });
  }
});

export default router;
