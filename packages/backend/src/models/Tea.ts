import mongoose, { Schema, Document } from 'mongoose';

interface TeaHerb {
  name: string;
  quantity: string;
}

export interface ITea extends Document {
  name: string;
  category?: string;
  herbs: TeaHerb[];
  benefits: string;
  prepMethod: string;
  createdAt: Date;
  updatedAt: Date;
}

const TeaSchema = new Schema<ITea>(
  {
    name: { type: String, required: true },
    category: { type: String },
    herbs: [
      {
        name: { type: String, required: true },
        quantity: { type: String, required: true },
      },
    ],
    benefits: { type: String, default: '' },
    prepMethod: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Tea = mongoose.model<ITea>('Tea', TeaSchema);
