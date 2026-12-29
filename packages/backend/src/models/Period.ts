import mongoose, { Schema, Document } from 'mongoose';
import { Timestamps } from './shared.js';

interface IPeriod extends Document, Timestamps {
  end: string;
  start: string;
}

// Datas como `YYYY-MM-DD`: são dias do calendário, sem horário nem fuso
const PeriodSchema = new Schema<IPeriod>(
  {
    end: { type: String, required: true },
    start: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export const Period = mongoose.model<IPeriod>('Period', PeriodSchema);
