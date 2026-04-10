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
