import { Composition } from '../types';

/** `totalNutrients` é da receita inteira; a porção é o total dividido por `servings`. */
export interface Recipe extends Composition {
  category?: string;
  image?: string | null;
  instructions: string;
  servings: number;
  url?: string;
}
