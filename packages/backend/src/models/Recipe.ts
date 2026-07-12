import mongoose, { Schema, Document } from 'mongoose';

interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

interface RecipeIngredient {
  food: string;
  quantity: string;
  calories?: number;
  nutrients?: Nutrient[];
}

export interface IRecipe extends Document {
  name: string;
  category?: string;
  ingredients: RecipeIngredient[];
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
    ingredients: [
      {
        food: { type: String, required: true },
        quantity: { type: String, required: true },
        calories: { type: Number },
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
    ],
    instructions: { type: String, default: '' },
    url: { type: String },
    image: { type: String },
    servings: { type: Number, default: 1, min: 1 },
    totalCalories: { type: Number },
    totalNutrients: [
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

export const Recipe = mongoose.model<IRecipe>('Recipe', RecipeSchema);
