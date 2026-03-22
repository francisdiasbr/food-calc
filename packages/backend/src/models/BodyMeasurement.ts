import mongoose, { Schema, Document } from 'mongoose';

interface Circumferences {
  waist?: number;
  hip?: number;
  chest?: number;
  abdomen?: number;
  leftArm?: number;
  rightArm?: number;
  leftThigh?: number;
  rightThigh?: number;
  leftCalf?: number;
  rightCalf?: number;
}

export interface IBodyMeasurement extends Document {
  date: string;
  weight?: number;
  bodyFat?: number;
  leanMass?: number;
  fatMass?: number;
  bmi?: number;
  leanMassPercent?: number;
  rmr?: number;
  whr?: number;
  circumferences?: Circumferences;
  createdAt: Date;
  updatedAt: Date;
}

const BodyMeasurementSchema = new Schema<IBodyMeasurement>(
  {
    date: { type: String, required: true, unique: true },
    weight: Number,
    bodyFat: Number,
    leanMass: Number,
    fatMass: Number,
    bmi: Number,
    leanMassPercent: Number,
    rmr: Number,
    whr: Number,
    circumferences: {
      waist: Number,
      hip: Number,
      chest: Number,
      abdomen: Number,
      leftArm: Number,
      rightArm: Number,
      leftThigh: Number,
      rightThigh: Number,
      leftCalf: Number,
      rightCalf: Number,
    },
  },
  { timestamps: true }
);

export const BodyMeasurement = mongoose.model<IBodyMeasurement>('BodyMeasurement', BodyMeasurementSchema);
