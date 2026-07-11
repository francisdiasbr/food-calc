import mongoose, { Schema, Document } from 'mongoose';

export type CategoryGroup = 'mundo' | 'outras';

export interface IRecipeCategory extends Document {
  name: string;
  group: CategoryGroup;
  createdAt: Date;
  updatedAt: Date;
}

const RecipeCategorySchema = new Schema<IRecipeCategory>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    group: { type: String, enum: ['mundo', 'outras'], default: 'outras' },
  },
  { timestamps: true }
);

export const RecipeCategory = mongoose.model<IRecipeCategory>('RecipeCategory', RecipeCategorySchema);
