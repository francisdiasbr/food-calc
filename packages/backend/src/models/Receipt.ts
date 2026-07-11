import mongoose, { Schema, Document } from 'mongoose';

interface ReceiptProduct {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

export interface IReceipt extends Document {
  url: string;
  chave?: string;
  store: {
    name: string;
    cnpj: string;
    address: string;
  };
  issuedAt: Date;
  number: string;
  series: string;
  total: number;
  discount: number;
  products: ReceiptProduct[];
  month: string;
  paymentMethod: 'va' | 'pix' | '';
  createdAt: Date;
  updatedAt: Date;
}

const ReceiptSchema = new Schema<IReceipt>(
  {
    url: { type: String, default: '' },
    // Chave de acesso da NF-e (44 dígitos) — identidade única da nota
    chave: { type: String, index: { unique: true, sparse: true } },
    store: {
      name: { type: String, required: true },
      cnpj: { type: String, default: '' },
      address: { type: String, default: '' },
    },
    issuedAt: { type: Date, required: true },
    number: { type: String, default: '' },
    series: { type: String, default: '' },
    total: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    products: [
      {
        name: { type: String, required: true },
        quantity: { type: Number, required: true },
        unit: { type: String, default: 'UN' },
        unitPrice: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],
    month: { type: String, required: true },
    paymentMethod: { type: String, enum: ['va', 'pix', ''], default: '' },
  },
  { timestamps: true }
);

export const Receipt = mongoose.model<IReceipt>('Receipt', ReceiptSchema);
