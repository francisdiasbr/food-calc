import mongoose, { Schema, Document } from 'mongoose';
import { FoodRecord, FoodRecordFields, Timestamps } from './shared.js';

interface IFavoriteFood extends Document, FoodRecord, Timestamps {
  category?: string;
  composition?: string;
  foodImage?: string;
  image?: string;
  nutriScore?: number;
  nutriScoreGrade?: string;
}

const FavoriteFoodSchema = new Schema<IFavoriteFood>(
  {
    ...FoodRecordFields,
    category: { type: String },
    composition: { type: String },
    foodImage: { type: String },
    image: { type: String },
    nutriScore: { type: Number },
    nutriScoreGrade: { type: String },
  },
  { timestamps: true }
);

FavoriteFoodSchema.index({ foodKey: 1, quantityKey: 1 }, { unique: true });
FavoriteFoodSchema.index({ updatedAt: -1 });

export const FavoriteFood = mongoose.model<IFavoriteFood>('FavoriteFood', FavoriteFoodSchema);
