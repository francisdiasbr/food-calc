import mongoose, { Schema, Document } from 'mongoose';

interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

export interface IFavoriteFood extends Document {
  foodKey: string;
  quantityKey: string;
  food: string;
  foodEN?: string;
  quantity: string;
  source?: string;
  category?: string;
  image?: string;
  foodImage?: string;
  composition?: string;
  brand?: string;
  nutriScore?: number;
  nutriScoreGrade?: string;
  nutrients: Nutrient[];
  createdAt: Date;
  updatedAt: Date;
}

const FavoriteFoodSchema = new Schema<IFavoriteFood>(
  {
    foodKey: { type: String, required: true },
    quantityKey: { type: String, required: true },
    food: { type: String, required: true },
    foodEN: { type: String },
    quantity: { type: String, required: true },
    source: { type: String },
    category: { type: String },
    image: { type: String },
    foodImage: { type: String },
    composition: { type: String },
    brand: { type: String },
    nutriScore: { type: Number },
    nutriScoreGrade: { type: String },
    nutrients: [
      {
        key: String,
        label: String,
        value: Number,
        unit: String,
        dv: Number,
        percent: Number,
      },
    ],
  },
  { timestamps: true }
);

FavoriteFoodSchema.index({ foodKey: 1, quantityKey: 1 }, { unique: true });
FavoriteFoodSchema.index({ updatedAt: -1 });

export const FavoriteFood = mongoose.model<IFavoriteFood>('FavoriteFood', FavoriteFoodSchema);
