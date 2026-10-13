import mongoose, { Schema, Document } from 'mongoose';
import { Composition, CompositionFields, Timestamps } from './shared.js';

interface IRecipe extends Document, Composition, Timestamps {
  category?: string;
  image?: string;
  instructions: string;
  servings: number;
  url?: string;
}

const RecipeSchema = new Schema<IRecipe>(
  {
    ...CompositionFields,
    category: { type: String },
    image: { type: String },
    instructions: { type: String, default: '' },
    servings: { type: Number, default: 1, min: 1 },
    url: { type: String },
  },
  { timestamps: true }
);

export const Recipe = mongoose.model<IRecipe>('Recipe', RecipeSchema);
