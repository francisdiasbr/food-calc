import BaseService from './BaseService';
import { Composition, Ingredient, Nutrient } from '../types';

/** O que o formulário de refeição/receita tem em mãos ao gravar. */
export interface CompositionDraft {
  ingredients: Ingredient[];
  name: string;
  totalCalories: number;
  totalNutrients: Nutrient[];
}

const toBody = ({ ingredients, name, totalCalories, totalNutrients }: CompositionDraft, extra: object) => ({
  ...extra,
  ingredients: ingredients.map(({ calories, food, nutrients, quantity }) => ({
    calories: Math.round(calories),
    food,
    nutrients,
    quantity,
  })),
  name: name.trim(),
  totalCalories: Math.round(totalCalories),
  totalNutrients,
});

/**
 * Base intermediária de refeições e receitas (mesmo shape no backend, prefixos diferentes),
 * no molde do DailyShoppingService do siga-front: exporta a classe, não uma instância.
 */
export default class CompositionService<T extends Composition> extends BaseService {
  loadAll() {
    return this.get<T[]>(undefined, this.prefix, { cache: true });
  }

  /** Cria, ou atualiza quando há `id`. `extra` leva os campos próprios do domínio. */
  save(draft: CompositionDraft, extra: object = {}, id?: string) {
    const body = toBody(draft, extra);
    if (id) return this.patch<T>(id, body);
    return this.post<T>(body);
  }
}
