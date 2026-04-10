export interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

export interface FavoriteEntry {
  _id: string;
  foodKey: string;
  quantityKey: string;
  food: string;
  foodEN?: string;
  quantity: string;
  source?: string;
  category?: string;
  image?: string;
  foodImage?: string;
  nutrients: Nutrient[];
  createdAt: string;
  updatedAt: string;
}

export interface CategorySection {
  title: string;
  data: FavoriteEntry[];
}

export type Period = 'manha' | 'almoco' | 'tarde' | 'noite';

export interface DailyMealEntry {
  _id: string;
  date: string;
  period: Period;
  food: string;
  quantity: string;
  source?: string;
  nutrients: Nutrient[];
  createdAt: string;
  updatedAt: string;
}

export interface AddDailyMealBody {
  date: string;
  period: Period;
  food: string;
  quantity: string;
  source?: string;
  nutrients: Nutrient[];
}
