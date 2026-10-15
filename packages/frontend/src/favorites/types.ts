import { FoodNutrition, NutriScoreFields } from '../types';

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
