import mongoose, { Schema, Document } from 'mongoose';
import { Timestamps } from './shared.js';

interface IStockItem extends Document, Timestamps {
  category?: string;
  expiryDate?: Date;
  name: string;
  notes?: string;
  purchaseDate?: Date;
  quantity: string;
}

const StockItemSchema = new Schema<IStockItem>(
  {
    category: { type: String },
    expiryDate: { type: Date },
    name: { type: String, required: true },
    notes: { type: String },
    purchaseDate: { type: Date },
    quantity: { type: String, required: true },
  },
  { timestamps: true }
);

export const StockItem = mongoose.model<IStockItem>('StockItem', StockItemSchema);
