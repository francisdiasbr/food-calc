import mongoose, { Schema, Document } from 'mongoose';
import { Timestamps } from './shared.js';

interface ICreditEntry extends Document, Timestamps {
  amount: number;
  date: Date;
  description: string;
  month: string;
}

const CreditEntrySchema = new Schema<ICreditEntry>(
  {
    amount: { type: Number, required: true },
    date: { type: Date, required: true },
    description: { type: String, default: 'Vale Alimentação' },
    month: { type: String, required: true },
  },
  { timestamps: true }
);

export const CreditEntry = mongoose.model<ICreditEntry>('CreditEntry', CreditEntrySchema);
