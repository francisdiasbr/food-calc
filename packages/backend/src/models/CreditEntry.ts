import mongoose, { Schema, Document } from 'mongoose';

export interface ICreditEntry extends Document {
  date: Date;
  amount: number;
  description: string;
  month: string;
  createdAt: Date;
  updatedAt: Date;
}

const CreditEntrySchema = new Schema<ICreditEntry>(
  {
    date: { type: Date, required: true },
    amount: { type: Number, required: true },
    description: { type: String, default: 'Vale Alimentação' },
    month: { type: String, required: true },
  },
  { timestamps: true }
);

export const CreditEntry = mongoose.model<ICreditEntry>('CreditEntry', CreditEntrySchema);
