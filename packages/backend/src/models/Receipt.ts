import mongoose, { Schema, Document } from 'mongoose';
import { Timestamps } from './shared.js';

export const PAYMENT_METHODS = ['va', 'dinheiro', 'fernando', ''] as const;

export type PaymentMethod = typeof PAYMENT_METHODS[number];

export interface ReceiptProduct {
  name: string;
  quantity: number;
  total: number;
  unit: string;
  unitPrice: number;
}

export interface ReceiptStore {
  address: string;
  cnpj: string;
  name: string;
}

interface IReceipt extends Document, Timestamps {
  chave?: string;
  discount: number;
  issuedAt: Date;
  month: string;
  number: string;
  paymentMethod: PaymentMethod;
  products: ReceiptProduct[];
  series: string;
  store: ReceiptStore;
  total: number;
  url: string;
}

const ReceiptProductSchema = new Schema<ReceiptProduct>({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  total: { type: Number, required: true },
  unit: { type: String, default: 'UN' },
  unitPrice: { type: Number, required: true },
});

const ReceiptSchema = new Schema<IReceipt>(
  {
    // Chave de acesso da NF-e (44 dígitos) — identidade única da nota
    chave: { type: String, index: { unique: true, sparse: true } },
    discount: { type: Number, default: 0 },
    issuedAt: { type: Date, required: true },
    month: { type: String, required: true },
    number: { type: String, default: '' },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: '' },
    products: [ReceiptProductSchema],
    series: { type: String, default: '' },
    store: {
      address: { type: String, default: '' },
      cnpj: { type: String, default: '' },
      name: { type: String, required: true },
    },
    total: { type: Number, required: true },
    url: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Receipt = mongoose.model<IReceipt>('Receipt', ReceiptSchema);
