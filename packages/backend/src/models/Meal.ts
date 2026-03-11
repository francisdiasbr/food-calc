import mongoose, { Schema, Document } from 'mongoose';

interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

interface MealIngredient {
  food: string;
  quantity: string;
  calories?: number;
  nutrients?: Nutrient[];
}

export interface IMeal extends Document {
  name: string;
  ingredients: MealIngredient[];
  totalCalories?: number;
  totalNutrients?: Nutrient[];
  createdAt: Date;
  updatedAt: Date;
}

const MealSchema = new Schema<IMeal>(
  {
    name: { type: String, required: true },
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

export const Meal = mongoose.model<IMeal>('Meal', MealSchema);
