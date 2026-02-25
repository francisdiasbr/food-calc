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

const NUTRIENT_SCHEMA = `[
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
]`;

router.post('/', async (req: Request<{}, {}, { image: string }>, res: Response) => {
  const { image } = req.body;

  if (!image) {
    res.status(400).json({ error: 'Image is required' });
    return;
  }

  // Strip data URL prefix if present
  const base64Match = image.match(/^data:image\/[^;]+;base64,(.+)$/);
  const base64Data = base64Match ? base64Match[1] : image;
  const mediaType = base64Match
    ? image.match(/^data:(image\/[^;]+);/)![1]
    : 'image/jpeg';

  try {
    // Step 1: Extract raw text from image with high detail
    const extractionRes = await getOpenAI().chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an OCR assistant. Transcribe the nutrition facts table from this photo exactly as it appears, preserving the column structure. Use | as column separator. Include the "Porção" (serving size) line. Do not interpret or modify values — transcribe them exactly as printed, including commas as decimal separators.`,
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Transcribe the complete nutrition label table from this photo. Preserve all columns and rows exactly.',
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mediaType};base64,${base64Data}`,
                detail: 'high',
              },
            },
          ],
        },
      ],
      temperature: 0,
      max_tokens: 1500,
    });

    const rawText = extractionRes.choices[0]?.message?.content;
    if (!rawText) {
      res.status(500).json({ error: 'Failed to read image' });
      return;
    }

    console.log('[NutritionFromImage] OCR result:', rawText);

    // Step 2: Parse the transcribed text into structured JSON
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You convert transcribed nutrition label text into structured JSON. Respond ONLY with valid JSON, no extra text.

Response format:
{
  "nutrients": ${NUTRIENT_SCHEMA},
  "quantity": "the serving size (porção) from the label"
}

CRITICAL — COLUMN SELECTION:
- The transcribed text may have multiple columns (e.g. "100g" and "50g").
- Identify the "Porção" (serving size) stated at the top of the label.
- Use ONLY the column that matches the porção for ALL nutrient values.
- Example: "Porção: 50g" → use the "50g" column. If row says "Proteínas (g) | 12 | 6", use 6 (NOT 12).
- If there is only one numeric column, use that.

OTHER RULES:
- The "value" field must be a number with dot decimal separator (Brazilian labels use comma — convert 1,6 → 1.6).
- Calculate "percent" as Math.round((value / dv) * 100), or 0 if dv is 0.
- If a nutrient from the schema is not present in the text, leave its value as 0.
- Only respond with valid JSON.`,
        },
        {
          role: 'user',
          content: `Here is the transcribed nutrition label:\n\n${rawText}\n\nConvert this to the JSON format. Use ONLY the per-serving (porção) column values.`,
        },
      ],
      temperature: 0,
      max_tokens: 2000,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: 'No response from AI' });
      return;
    }

    // Strip markdown code fences if present
    const cleaned = content.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');

    let parsed: { nutrients: unknown; quantity?: string };
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error('[NutritionFromImage] Failed to parse:', content);
      res.status(500).json({ error: 'Failed to parse AI response' });
      return;
    }

    res.json({
      nutrients: parsed.nutrients,
      quantity: parsed.quantity,
    });
  } catch (error) {
    console.error('[NutritionFromImage] Error:', error);
    res.status(500).json({ error: 'Failed to extract nutrition from image' });
  }
});

export default router;
