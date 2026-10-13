// Edamam Nutrition Analysis API Service
// Docs: https://developer.edamam.com/edamam-nutrition-api
import type { FoodNutrition, Nutrient } from '../models/shared.js';
import { NUTRIENT_DEFS, findNutrient, percentOfDv } from '../utils/nutrients.js';

const EDAMAM_API_BASE = 'https://api.edamam.com/api/nutrition-data';
const APP_ID = () => process.env.EDAMAM_APP_ID || '';
const APP_KEY = () => process.env.EDAMAM_APP_KEY || '';

// Lookup rápido: edamamKey → definição
const EDAMAM_KEY_MAP = new Map(NUTRIENT_DEFS.map(d => [d.edamamKey, d]));

interface EdamamNutrient {
  label: string;
  quantity: number;
  unit: string;
}

interface EdamamIngredientParsed {
  food: string;
  foodId: string;
  foodMatch: string;
  measure: string;
  nutrients: Record<string, EdamamNutrient>;
  quantity: number;
  retainedWeight: number;
  status: string;
  weight: number;
}

interface EdamamNutritionResponse {
  calories: number;
  ingredients: Array<{
    parsed: EdamamIngredientParsed[];
    text: string;
  }>;
  totalNutrients: Record<string, EdamamNutrient>;
  totalWeight: number;
  uri: string;
}

/**
 * Monta a string de ingrediente para a API: "100g banana", "1 banana", etc.
 */
function buildIngredientString(food: string, quantity: string, foodEN?: string): string {
  const effectiveFood = foodEN || food;

  const q = quantity.toLowerCase().trim();

  // Sem quantidade — usar "100g" como default (funciona para contáveis e não-contáveis)
  if (!q) return `100g ${effectiveFood}`;

  // Se a quantidade já contém o nome do alimento, usa direto
  if (q.includes(food.toLowerCase())) {
    return quantity;
  }

  // Se o nome do alimento já contém uma quantidade (ex: "sorvete 200g"), usa direto
  const foodQuantityMatch = effectiveFood.match(/\b(\d+\.?\d*)\s*(g|kg|ml|l|un|unidade)\b/i);
  if (foodQuantityMatch) {
    return effectiveFood;
  }

  // Converte unidades PT-BR para formato que a API entende
  const match = q.match(/([\d.]+)\s*(.*)/);
  if (!match) return `1 ${effectiveFood}`;

  const value = match[1];
  const unit = match[2].trim();

  if (unit.includes('kg')) {
    return `${parseFloat(value) * 1000}g ${effectiveFood}`;
  } else if (unit.includes('g') || unit.includes('gram')) {
    return `${value}g ${effectiveFood}`;
  } else if (unit.includes('ml')) {
    return `${value}ml ${effectiveFood}`;
  } else if (unit.includes('l')) {
    return `${parseFloat(value) * 1000}ml ${effectiveFood}`;
  } else if (unit.includes('unidade') || unit.includes('un')) {
    return `${value} ${effectiveFood}`;
  } else if (unit) {
    // Tenta passar a unidade como está (cup, tbsp, etc.)
    return `${value} ${unit} ${effectiveFood}`;
  }

  // Default: número + alimento
  return `${value} ${effectiveFood}`;
}

/**
 * Chama a Edamam Nutrition Analysis API.
 * Devolve null no 429 (rate limit); os demais erros HTTP viram exceção.
 */
async function fetchNutritionData(ingredientText: string): Promise<EdamamNutritionResponse | null> {
  const url = `${EDAMAM_API_BASE}?app_id=${APP_ID()}&app_key=${APP_KEY()}&ingr=${encodeURIComponent(ingredientText)}`;

  const response = await fetch(url);

  if (response.status === 429) return null;

  if (!response.ok) {
    throw new Error(`Edamam API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Medidas da Edamam em PT-BR. A ordem importa: o match parcial em translateMeasure
// usa a primeira chave contida na medida, por isso a tabela não é alfabética.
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

/**
 * Formata o resultado de nutrientes no formato flat array
 */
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
      // Edamam retorna VITD em mcg; converte para UI (×40)
      raw[def.key] = def.key === 'vitaminD' ? info.quantity * 40 : info.quantity;
    }
  }

  // Monta o array flat na ordem definida por NUTRIENT_DEFS
  const nutrients: Nutrient[] = NUTRIENT_DEFS
    .filter(def => raw[def.key] != null)
    .map(def => ({
      dv: def.dv,
      key: def.key,
      label: def.label,
      percent: percentOfDv(raw[def.key], def.dv),
      unit: def.unit,
      value: def.key === 'calories' ? Math.round(raw[def.key]) : raw[def.key],
    }));

  return { nutrients, parsedQuantity };
}

interface NutritionResponse extends FoodNutrition {
  source: 'edamam';
}

type EdamamFailReason = 'no_credentials' | 'not_found' | 'rate_limited';

type EdamamResult =
  | { data: NutritionResponse; ok: true }
  | { ok: false; reason: EdamamFailReason };

const fail = (reason: EdamamFailReason): EdamamResult => ({ ok: false, reason });

// Pula Edamam temporariamente após rate limit (429)
let rateLimitedUntil = 0;

/**
 * Busca e calcula valores nutricionais usando a Edamam Nutrition Analysis API.
 * Devolve o motivo da falha quando não há credenciais, o alimento não é
 * encontrado ou a cota estourou.
 */
export async function getNutritionFromEdamam(food: string, quantity: string, foodEN?: string): Promise<EdamamResult> {
  if (!APP_ID() || !APP_KEY()) {
    console.log('[Edamam] API credentials not configured, skipping');
    return fail('no_credentials');
  }

  // Pula se ainda em rate limit
  if (Date.now() < rateLimitedUntil) {
    const remainingSec = Math.ceil((rateLimitedUntil - Date.now()) / 1000);
    console.log(`[Edamam] Rate limit ativo, pulando (${remainingSec}s restantes)`);
    return fail('rate_limited');
  }

  try {
    const data = await fetchNutritionData(buildIngredientString(food, quantity, foodEN));

    if (!data) {
      // 429: pausa Edamam por 10 minutos (evita chamadas e traduções inúteis)
      rateLimitedUntil = Date.now() + 10 * 60 * 1000;
      console.log('[Edamam] Rate limit atingido, pausando por 10 minutos');
      return fail('rate_limited');
    }

    const nutrition = formatNutritionResult(data);
    const calories = nutrition ? findNutrient(nutrition.nutrients, 'calories')?.value : undefined;

    // Sem nutrientes, ou sem calorias > 0
    if (!nutrition || calories === undefined || calories === 0) {
      console.log(`[Edamam] Sem resultados válidos para "${food}"`);
      return fail('not_found');
    }

    return {
      data: {
        food,
        nutrients: nutrition.nutrients,
        quantity: nutrition.parsedQuantity,
        source: 'edamam',
      },
      ok: true,
    };
  } catch (error) {
    console.error('[Edamam] Erro ao buscar dados:', error);
    return fail('not_found');
  }
}
