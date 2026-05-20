import { FOOD_CATEGORIES } from '../../constants/categories';

export const CATEGORIES = [
  ...FOOD_CATEGORIES.slice(0, 20), 'Não categorizado', ...FOOD_CATEGORIES.slice(20),
];
