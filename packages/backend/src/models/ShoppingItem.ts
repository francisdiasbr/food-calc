import { Schema, model } from 'mongoose';

const ShoppingItemSchema = new Schema({
  name:      { type: String, required: true },
  quantity:  { type: String, default: '' },
  category:  { type: String, default: 'Outros' },
  checked:   { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export const ShoppingItem = model('ShoppingItem', ShoppingItemSchema);
