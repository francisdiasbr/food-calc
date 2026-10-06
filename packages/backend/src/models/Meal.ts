import mongoose, { Schema, Document } from 'mongoose';
import { Nutrient, NutrientSchema, Ingredient, IngredientSchema } from './shared.js';

export interface IMeal extends Document {
  name: string;
  ingredients: Ingredient[];
  totalCalories?: number;
  totalNutrients?: Nutrient[];
  createdAt: Date;
  updatedAt: Date;
}

const MealSchema = new Schema<IMeal>(
  {
    name: { type: String, required: true },
    ingredients: [IngredientSchema],
    totalCalories: { type: Number },
    totalNutrients: [NutrientSchema],
  },
  { timestamps: true }
);

export const Meal = mongoose.model<IMeal>('Meal', MealSchema);
