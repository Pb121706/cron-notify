import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const timeLogSchema = new Schema({
  time: { type: Date, required: true, default: Date.now },
});

export type TimeLogFields = InferSchemaType<typeof timeLogSchema>;

// 熱重載時沿用已註冊的 model，避免 OverwriteModelError
export const TimeLog: Model<TimeLogFields> =
  (mongoose.models.TimeLog as Model<TimeLogFields>) ??
  mongoose.model<TimeLogFields>("TimeLog", timeLogSchema);
