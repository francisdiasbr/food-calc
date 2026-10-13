import mongoose, { Schema, Document } from 'mongoose';
import { Timestamps } from './shared.js';

export const CATEGORY_GROUPS = ['mundo', 'outras'] as const;

export type CategoryGroup = typeof CATEGORY_GROUPS[number];

interface IRecipeCategory extends Document, Timestamps {
  group: CategoryGroup;
  name: string;
}

const RecipeCategorySchema = new Schema<IRecipeCategory>(
  {
    group: { type: String, enum: CATEGORY_GROUPS, default: 'outras' },
    name: { type: String, required: true, unique: true, trim: true },
  },
  { timestamps: true }
);

export const RecipeCategory = mongoose.model<IRecipeCategory>('RecipeCategory', RecipeCategorySchema);
