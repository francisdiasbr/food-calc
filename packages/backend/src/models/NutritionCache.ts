import mongoose, { Schema, Document } from 'mongoose';

interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

export interface INutritionCache extends Document {
  foodKey: string;
  quantityKey: string;
  food: string;
  foodEN?: string;
  quantity: string;
  source?: string;
  brand?: string;
  nutrients: Nutrient[];
  createdAt: Date;
  updatedAt: Date;
}

const NutritionCacheSchema = new Schema<INutritionCache>(
  {
    foodKey: { type: String, required: true },
    quantityKey: { type: String, required: true },
    food: { type: String, required: true },
    foodEN: { type: String },
    quantity: { type: String, required: true },
    source: { type: String },
    brand: { type: String },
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

NutritionCacheSchema.index({ foodKey: 1, quantityKey: 1 }, { unique: true });

export const NutritionCache = mongoose.model<INutritionCache>('NutritionCache', NutritionCacheSchema);
