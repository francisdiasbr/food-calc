import mongoose, { Schema, Document } from 'mongoose';
import { Nutrient, NutrientSchema, Ingredient, IngredientSchema } from './shared.js';

export interface IRecipe extends Document {
  name: string;
  category?: string;
  ingredients: Ingredient[];
  instructions: string;
  url?: string;
  image?: string;
  servings: number;
  totalCalories?: number;
  totalNutrients?: Nutrient[];
  createdAt: Date;
  updatedAt: Date;
}

const RecipeSchema = new Schema<IRecipe>(
  {
    name: { type: String, required: true },
    category: { type: String },
    ingredients: [IngredientSchema],
    instructions: { type: String, default: '' },
    url: { type: String },
    image: { type: String },
    servings: { type: Number, default: 1, min: 1 },
    totalCalories: { type: Number },
    totalNutrients: [NutrientSchema],
  },
  { timestamps: true }
);

export const Recipe = mongoose.model<IRecipe>('Recipe', RecipeSchema);
