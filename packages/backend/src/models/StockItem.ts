import mongoose, { Schema, Document } from 'mongoose';

export interface IStockItem extends Document {
  name: string;
  quantity: string;
  category?: string;
  notes?: string;
  purchaseDate?: Date;
  expiryDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const StockItemSchema = new Schema<IStockItem>(
  {
    name: { type: String, required: true },
    quantity: { type: String, required: true },
    category: { type: String },
    notes: { type: String },
    purchaseDate: { type: Date },
    expiryDate: { type: Date },
  },
  { timestamps: true }
);

export const StockItem = mongoose.model<IStockItem>('StockItem', StockItemSchema);
