export interface Nutrient {
  dv: number;
  key: string;
  label: string;
  percent: number;
  unit: string;
  value: number;
}

/** Alimento + quantidade + nutrientes: a base de favoritos, ingredientes, buscas e entradas do diário. */
export interface FoodNutrition {
  food: string;
  nutrients: Nutrient[];
  quantity: string;
}

/**
 * Calculados no backend (routes/calories.ts) — o front apenas exibe.
 * grade null/ausente = item in natura, pontuado por IND em vez de Nutri-Score.
 */
export interface NutriScoreFields {
  nutriScore?: number;
  nutriScoreGrade?: string | null;
}

export interface FavoriteEntry extends FoodNutrition, NutriScoreFields {
  _id: string;
  brand?: string;
  category?: string;
  composition?: string;
  createdAt?: string;
  foodEN?: string;
  foodImage?: string;
  foodKey: string;
  image?: string;
  quantityKey: string;
  source?: string;
}

/** Par que identifica um favorito nas rotas de PATCH/DELETE/imagem. */
export type FavoriteRef = Pick<FavoriteEntry, 'foodKey' | 'quantityKey'>;

/** Valores lidos de uma foto de tabela nutricional; pré-preenchem o formulário manual. */
export interface ParsedLabel {
  brand?: string;
  composition?: string;
  food?: string;
  foodImage?: string;
  nutrients?: Record<string, number>;
  quantity?: string;
}

export interface NutritionResult extends FoodNutrition, NutriScoreFields {
  favorited?: boolean;
  foodKey?: string;
  image?: string;
  quantityKey?: string;
  source?: 'claude' | 'edamam' | 'manual';
}

/** Um alimento com quantidade dentro de uma receita ou refeição. */
export interface Ingredient extends FoodNutrition {
  calories: number;
}

/** Campos comuns a Meal e Recipe (espelho de `Composition` no backend). */
export interface Composition {
  _id: string;
  createdAt: string;
  ingredients: Ingredient[];
  name: string;
  totalCalories?: number;
  totalNutrients?: Nutrient[];
}

export type Meal = Composition;

/** `totalNutrients` é da receita inteira; a porção é o total dividido por `servings`. */
export interface Recipe extends Composition {
  category?: string;
  image?: string | null;
  instructions: string;
  servings: number;
  url?: string;
}

/** Total de nutrientes de um dia, como devolvido por /api/daily-meals/summary. */
export interface DaySummary {
  date: string;
  nutrients: Record<string, number>;
}

/** Períodos do dia na ordem de exibição (espelho de `MEAL_PERIODS` no backend). */
export const PERIODS = ['manha', 'almoco', 'tarde', 'noite'] as const;

export type Period = typeof PERIODS[number];

export interface DailyMealEntry extends FoodNutrition {
  _id: string;
  date: string;
  period: Period;
  source?: string;
}

export interface StockItem {
  _id: string;
  category?: string;
  expiryDate?: string;
  name: string;
  notes?: string;
  purchaseDate?: string;
  quantity: string;
}

export interface ShoppingItem {
  _id: string;
  category: string;
  checked: boolean;
  createdAt: string;
  name: string;
  quantity: string;
}

/** Item do autocomplete do Planner: favorito, refeição ou receita (por porção). */
export interface SuggestionItem {
  id: string;
  name: string;
  nutrients: Nutrient[];
  quantity: string;
  type: 'alimento' | 'receita' | 'refeição';
}

// ---------- Compras: espelho de models/Receipt.ts, models/Credit.ts e services/priceCompare.ts do backend
export interface ReceiptProduct {
  name: string;
  quantity: number;
  total: number;
  unit: string;
  unitPrice: number;
}

export interface ReceiptStore {
  address: string;
  cnpj: string;
  name: string;
}

export interface PricePerUnit {
  label: string;
  value: number;
}

export interface CompareOption {
  link: string | null;
  name: string;
  price: number | null;
  pricePerUnit: PricePerUnit | null;
}

export interface CompareResult {
  options: CompareOption[];
  receiptActualBase: number | null;
  receiptName: string;
  receiptPricePerUnit: PricePerUnit | null;
  receiptUnit: string;
  receiptUnitPrice: number;
}

/** Formas de pagamento na ordem de exibição; '' = não informada */
export const PAYMENT_METHODS = ['va', 'pix', 'fernando'] as const;
export type PaymentMethod = typeof PAYMENT_METHODS[number] | '';

/** Lojas de comparação na ordem de exibição */
export const STORES = ['atacadao', 'carrefour'] as const;
export type Store = typeof STORES[number];

export interface ParsedReceipt {
  chave?: string;
  discount: number;
  issuedAt: string;
  number: string;
  products: ReceiptProduct[];
  series: string;
  store: ReceiptStore;
  total: number;
}

export interface Receipt extends ParsedReceipt {
  _id: string;
  month: string;
  paymentMethod: PaymentMethod;
  url: string;
}

export interface CreditEntry {
  _id: string;
  amount: number;
  date: string;
  description: string;
  month: string;
}
