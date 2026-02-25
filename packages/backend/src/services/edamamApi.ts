// Edamam Nutrition Analysis API Service
// Docs: https://developer.edamam.com/edamam-nutrition-api

import OpenAI from 'openai';

const EDAMAM_API_BASE = 'https://api.edamam.com/api/nutrition-data';
const APP_ID = () => process.env.EDAMAM_APP_ID || '';
const APP_KEY = () => process.env.EDAMAM_APP_KEY || '';

let openai: OpenAI;
function getOpenAI() {
  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
}

/**
 * Traduz texto de alimento PT-BR → inglês para a Edamam API.
 * Retorna null se não conseguir traduzir.
 */
async function translateToEnglish(text: string): Promise<string | null> {
  if (!process.env.OPENAI_API_KEY) return null;

  try {
    console.log(`[Tradução] Traduzindo: "${text}"`);
    const start = Date.now();
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You receive a food ingredient text that may be in Portuguese or English. If it is in Portuguese, translate it to English. If it is already in English, return it unchanged. Keep quantities and units. Reply with ONLY the text in English, nothing else.',
        },
        { role: 'user', content: text },
      ],
      temperature: 0,
      max_tokens: 100,
    });
    const result = completion.choices[0]?.message?.content?.trim() || null;
    console.log(`[Tradução] Resultado: "${result}" (${Date.now() - start}ms)`);
    return result;
  } catch (error) {
    console.error('[Tradução] Erro:', error);
    return null;
  }
}

interface NutrientDef {
  key: string;
  edamamKey: string;
  label: string;
  unit: string;
  dv: number; // 0 = sem DV definido
}

// Definição unificada de todos os nutrientes
// A ordem deste array define a ordem de exibição
const NUTRIENT_DEFS: NutrientDef[] = [
  // Calorias
  { key: 'calories', edamamKey: 'ENERC_KCAL', label: 'Calorias', unit: 'kcal', dv: 2000 },
  // Resumo principal
  { key: 'water', edamamKey: 'WATER', label: 'Água', unit: 'g', dv: 0 },
  { key: 'protein', edamamKey: 'PROCNT', label: 'Proteína', unit: 'g', dv: 50 },
  // Carboidratos + sub-itens
  { key: 'carbs', edamamKey: 'CHOCDF', label: 'Carboidratos', unit: 'g', dv: 300 },
  { key: 'netCarbs', edamamKey: 'CHOCDF.net', label: 'Carboidratos Líquidos', unit: 'g', dv: 0 },
  { key: 'fiber', edamamKey: 'FIBTG', label: 'Fibra Alimentar', unit: 'g', dv: 25 },
  { key: 'sugar', edamamKey: 'SUGAR', label: 'Açúcares', unit: 'g', dv: 50 },
  { key: 'addedSugar', edamamKey: 'SUGAR.added', label: 'Açúcar Adicionado', unit: 'g', dv: 50 },
  { key: 'sugarAlcohol', edamamKey: 'Sugar.alcohol', label: 'Álcool de Açúcar', unit: 'g', dv: 0 },
  // Gorduras + sub-itens
  { key: 'fat', edamamKey: 'FAT', label: 'Gordura Total', unit: 'g', dv: 65 },
  { key: 'saturatedFat', edamamKey: 'FASAT', label: 'Gordura Saturada', unit: 'g', dv: 20 },
  { key: 'transFat', edamamKey: 'FATRN', label: 'Gordura Trans', unit: 'g', dv: 0 },
  { key: 'monoFat', edamamKey: 'FAMS', label: 'Gordura Monoinsaturada', unit: 'g', dv: 0 },
  { key: 'polyFat', edamamKey: 'FAPU', label: 'Gordura Poli-insaturada', unit: 'g', dv: 0 },
  { key: 'cholesterol', edamamKey: 'CHOLE', label: 'Colesterol', unit: 'mg', dv: 300 },
  // Sódio
  { key: 'sodium', edamamKey: 'NA', label: 'Sódio', unit: 'mg', dv: 2300 },
  // Vitaminas
  { key: 'vitaminA', edamamKey: 'VITA_RAE', label: 'Vitamina A', unit: 'mcg', dv: 900 },
  { key: 'vitaminB1', edamamKey: 'THIA', label: 'Vitamina B1 (Tiamina)', unit: 'mg', dv: 1.2 },
  { key: 'vitaminB2', edamamKey: 'RIBF', label: 'Vitamina B2 (Riboflavina)', unit: 'mg', dv: 1.3 },
  { key: 'vitaminB3', edamamKey: 'NIA', label: 'Vitamina B3 (Niacina)', unit: 'mg', dv: 16 },
  { key: 'vitaminB6', edamamKey: 'VITB6A', label: 'Vitamina B6', unit: 'mg', dv: 1.7 },
  { key: 'vitaminB12', edamamKey: 'VITB12', label: 'Vitamina B12', unit: 'mcg', dv: 2.4 },
  { key: 'vitaminC', edamamKey: 'VITC', label: 'Vitamina C', unit: 'mg', dv: 90 },
  { key: 'vitaminD', edamamKey: 'VITD', label: 'Vitamina D', unit: 'mcg', dv: 20 },
  { key: 'vitaminE', edamamKey: 'TOCPHA', label: 'Vitamina E', unit: 'mg', dv: 15 },
  { key: 'vitaminK', edamamKey: 'VITK1', label: 'Vitamina K', unit: 'mcg', dv: 120 },
  { key: 'folate', edamamKey: 'FOLDFE', label: 'Folato', unit: 'mcg', dv: 400 },
  { key: 'folateFood', edamamKey: 'FOLFD', label: 'Folato (Alimentos)', unit: 'mcg', dv: 0 },
  { key: 'folicAcid', edamamKey: 'FOLAC', label: 'Ácido Fólico', unit: 'mcg', dv: 0 },
  // Minerais
  { key: 'calcium', edamamKey: 'CA', label: 'Cálcio', unit: 'mg', dv: 1000 },
  { key: 'iron', edamamKey: 'FE', label: 'Ferro', unit: 'mg', dv: 18 },
  { key: 'magnesium', edamamKey: 'MG', label: 'Magnésio', unit: 'mg', dv: 400 },
  { key: 'phosphorus', edamamKey: 'P', label: 'Fósforo', unit: 'mg', dv: 1250 },
  { key: 'potassium', edamamKey: 'K', label: 'Potássio', unit: 'mg', dv: 3500 },
  { key: 'zinc', edamamKey: 'ZN', label: 'Zinco', unit: 'mg', dv: 11 },
  { key: 'copper', edamamKey: 'CU', label: 'Cobre', unit: 'mg', dv: 0.9 },
  { key: 'manganese', edamamKey: 'MN', label: 'Manganês', unit: 'mg', dv: 2.3 },
  { key: 'selenium', edamamKey: 'SE', label: 'Selênio', unit: 'mcg', dv: 55 },
];

// Lookup rápido: edamamKey → definição
const EDAMAM_KEY_MAP = new Map(NUTRIENT_DEFS.map(d => [d.edamamKey, d]));

interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

interface EdamamNutrient {
  label: string;
  quantity: number;
  unit: string;
}

interface EdamamIngredientParsed {
  quantity: number;
  measure: string;
  foodMatch: string;
  food: string;
  foodId: string;
  weight: number;
  retainedWeight: number;
  nutrients: Record<string, EdamamNutrient>;
  status: string;
}

interface EdamamNutritionResponse {
  uri: string;
  calories: number;
  totalWeight: number;
  totalNutrients: Record<string, EdamamNutrient>;
  ingredients: Array<{
    text: string;
    parsed: EdamamIngredientParsed[];
  }>;
}

/**
 * Monta a string de ingrediente para a API: "100g banana", "1 banana", etc.
 */
function buildIngredientString(food: string, quantity: string): string {
  const q = quantity.toLowerCase().trim();

  // Sem quantidade — usar "100g" como default (funciona para contáveis e não-contáveis)
  if (!q) return `100g ${food}`;

  // Se a quantidade já contém o nome do alimento, usa direto
  if (q.includes(food.toLowerCase())) {
    return quantity;
  }

  // Se o nome do alimento já contém uma quantidade (ex: "sorvete 200g"), usa direto
  const foodQuantityMatch = food.match(/\b(\d+\.?\d*)\s*(g|kg|ml|l|un|unidade)\b/i);
  if (foodQuantityMatch) {
    return food;
  }

  // Converte unidades PT-BR para formato que a API entende
  const match = q.match(/([\d.]+)\s*(.*)/);
  if (!match) return `1 ${food}`;

  const value = match[1];
  const unit = match[2].trim();

  if (unit.includes('kg')) {
    return `${parseFloat(value) * 1000}g ${food}`;
  } else if (unit.includes('g') || unit.includes('gram')) {
    return `${value}g ${food}`;
  } else if (unit.includes('ml')) {
    return `${value}ml ${food}`;
  } else if (unit.includes('l')) {
    return `${parseFloat(value) * 1000}ml ${food}`;
  } else if (unit.includes('unidade') || unit.includes('un')) {
    return `${value} ${food}`;
  } else if (unit) {
    // Tenta passar a unidade como está (cup, tbsp, etc.)
    return `${value} ${unit} ${food}`;
  }

  // Default: número + alimento
  return `${value} ${food}`;
}

/**
 * Chama a Edamam Nutrition Analysis API
 */
async function fetchNutritionData(ingredientText: string): Promise<EdamamNutritionResponse> {
  const url = `${EDAMAM_API_BASE}?app_id=${APP_ID()}&app_key=${APP_KEY()}&ingr=${encodeURIComponent(ingredientText)}`;

  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 429) {
      console.log('[Edamam] Rate limit atingido (cota diária ou por minuto), pulando para fallback');
    }
    throw new Error(`Edamam API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Formata o resultado de nutrientes no formato flat array
 */
const MEASURE_PT: Record<string, string> = {
  'whole': 'unidade',
  'unit': 'unidade',
  'serving': 'porção',
  'slice': 'fatia',
  'piece': 'pedaço',
  'cup': 'xícara',
  'tablespoon': 'colher de sopa',
  'teaspoon': 'colher de chá',
  'ounce': 'onça',
  'pound': 'libra',
  'clove': 'dente',
  'leaf': 'folha',
  'stalk': 'talo',
  'bunch': 'maço',
  'head': 'cabeça',
  'medium': 'médio',
  'large': 'grande',
  'small': 'pequeno',
  'can': 'lata',
  'bottle': 'garrafa',
  'packet': 'pacote',
  'bag': 'saco',
  'box': 'caixa',
  'container': 'pote',
  'ear': 'espiga',
  'strip': 'tira',
  'fillet': 'filé',
  'breast': 'peito',
  'thigh': 'coxa',
  'wing': 'asa',
  'leg': 'perna',
  'link': 'unidade',
};

function translateMeasure(measure: string): string {
  const lower = measure.toLowerCase().trim();
  // Tenta match exato
  if (MEASURE_PT[lower]) return MEASURE_PT[lower];
  // Tenta match parcial (ex: "Whole" → "whole")
  for (const [en, pt] of Object.entries(MEASURE_PT)) {
    if (lower.includes(en)) return pt;
  }
  // Não traduzido — retorna original
  return measure;
}

function formatNutritionResult(data: EdamamNutritionResponse): { nutrients: Nutrient[]; parsedQuantity: string } | null {
  const parsed = data.ingredients?.[0]?.parsed?.[0];

  // Usa parsed.nutrients se disponível, senão totalNutrients
  const nutrientSource = parsed?.nutrients
    ? Object.entries(parsed.nutrients)
    : Object.entries(data.totalNutrients || {});

  if (nutrientSource.length === 0) {
    return null;
  }

  // Monta a porção interpretada pela Edamam (traduzida para PT-BR)
  const weight = parsed ? Math.round(parsed.weight) : Math.round(data.totalWeight || 0);
  const measurePt = parsed?.measure ? translateMeasure(parsed.measure) : null;
  const parsedQuantity = parsed?.quantity && measurePt
    ? `${parsed.quantity} ${measurePt} (${weight}g)`
    : `${weight}g`;

  // Extrai valores brutos do Edamam
  const raw: Record<string, number> = {};
  for (const [edamamKey, info] of nutrientSource) {
    if (info.quantity == null) continue;
    const def = EDAMAM_KEY_MAP.get(edamamKey);
    if (def) {
      raw[def.key] = info.quantity;
    }
  }

  // Monta o array flat na ordem definida por NUTRIENT_DEFS
  const nutrients: Nutrient[] = NUTRIENT_DEFS
    .filter(def => raw[def.key] != null)
    .map(def => ({
      key: def.key,
      label: def.label,
      value: def.key === 'calories' ? Math.round(raw[def.key]) : raw[def.key],
      unit: def.unit,
      dv: def.dv,
      percent: def.dv > 0 ? Math.round((raw[def.key] / def.dv) * 100) : 0,
    }));

  return { nutrients, parsedQuantity };
}

/**
 * Busca e calcula valores nutricionais usando a Edamam Nutrition Analysis API
 * Retorna null se não encontrar o alimento ou credenciais não configuradas
 */
interface NutritionResponse {
  food: string;
  quantity: string;
  source: 'edamam';
  nutrients: Nutrient[];
}

// Pula Edamam temporariamente após rate limit (429)
let rateLimitedUntil = 0;

export async function getNutritionFromEdamam(food: string, quantity: string): Promise<NutritionResponse | null> {
  const appId = APP_ID();
  const appKey = APP_KEY();

  if (!appId || !appKey) {
    console.log('[Edamam] API credentials not configured, skipping');
    return null;
  }

  // Pula se ainda em rate limit (evita tradução desnecessária)
  if (Date.now() < rateLimitedUntil) {
    console.log('[Edamam] Rate limit ativo, pulando para fallback');
    return null;
  }

  try {
    const ingredientText = buildIngredientString(food, quantity);

    // Traduz PT-BR → inglês para a Edamam API
    const translated = await translateToEnglish(ingredientText);
    const queryText = translated || ingredientText;
    console.log(`[Edamam] Buscando: "${queryText}"${translated ? ` (traduzido de "${ingredientText}")` : ''}`);

    const start = Date.now();
    const data = await fetchNutritionData(queryText);
    const elapsed = Date.now() - start;

    console.log(`[Edamam] Resposta em ${elapsed}ms`);
    const nutrition = formatNutritionResult(data);

    if (!nutrition) {
      console.log(`[Edamam] Sem resultados válidos para "${food}"`);
      return null;
    }

    // Verifica se tem calorias > 0
    const caloriesNutrient = nutrition.nutrients.find(n => n.key === 'calories');
    if (!caloriesNutrient || caloriesNutrient.value === 0) {
      console.log(`[Edamam] Sem resultados válidos para "${food}"`);
      return null;
    }

    console.log(`[Edamam] Calorias: ${caloriesNutrient.value} kcal`);

    return {
      food,
      quantity: nutrition.parsedQuantity,
      source: 'edamam',
      nutrients: nutrition.nutrients,
    };
  } catch (error) {
    // Se for 429, pausa Edamam por 10 minutos (evita chamadas e traduções inúteis)
    if (error instanceof Error && error.message.includes('429')) {
      rateLimitedUntil = Date.now() + 10 * 60 * 1000;
      console.log('[Edamam] Rate limit atingido, pausando por 10 minutos');
    } else {
      console.error('[Edamam] Erro ao buscar dados:', error);
    }
    return null;
  }
}
