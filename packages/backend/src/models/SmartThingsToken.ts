import mongoose, { Schema, Document } from 'mongoose';

export interface ISmartThingsToken extends Document {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  scope: string;
  tokenType: string;
}

const SmartThingsTokenSchema = new Schema<ISmartThingsToken>(
  {
    accessToken: { type: String, required: true },
    refreshToken: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    scope: { type: String, default: '' },
    tokenType: { type: String, default: 'Bearer' },
  },
  { timestamps: true }
);

export const SmartThingsToken = mongoose.model<ISmartThingsToken>('SmartThingsToken', SmartThingsTokenSchema);
