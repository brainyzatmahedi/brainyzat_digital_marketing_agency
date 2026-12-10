import mongoose, { Schema, type Model } from "mongoose";

type Lead = {
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  ipHash: string;
  userAgent: string;
  createdAt: Date;
};

const schema = new Schema<Lead>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    service: { type: String, required: true },
    message: { type: String, required: true },
    ipHash: { type: String, required: true },
    userAgent: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const Lead =
  (mongoose.models.Lead as Model<Lead> | undefined) ??
  mongoose.model<Lead>("Lead", schema);
