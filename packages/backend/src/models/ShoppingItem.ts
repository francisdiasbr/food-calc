import mongoose, { Schema, Document } from 'mongoose';
import { Timestamps } from './shared.js';

interface IShoppingItem extends Document, Timestamps {
  category: string;
  checked: boolean;
  name: string;
  quantity: string;
}

const ShoppingItemSchema = new Schema<IShoppingItem>(
  {
    category: { type: String, default: 'Outros' },
    checked: { type: Boolean, default: false },
    name: { type: String, required: true },
    quantity: { type: String, default: '' },
  },
  { timestamps: true }
);

export const ShoppingItem = mongoose.model<IShoppingItem>('ShoppingItem', ShoppingItemSchema);
