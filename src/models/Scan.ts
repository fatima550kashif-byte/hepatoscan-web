import {
  Schema,
  Types,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";
import { CLASS_NAMES, type ScanRecord } from "@/lib/types";

const GradCamSchema = new Schema(
  {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    radius: { type: Number, required: true },
    intensity: { type: Number, required: true },
  },
  { _id: false }
);

const ScanSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    caseLabel: { type: String, required: true, trim: true, maxlength: 80 },
    fileName: { type: String, required: true, maxlength: 200 },
    fileSize: { type: Number, required: true },
    mimeType: { type: String, required: true },
    predictedClass: { type: String, enum: CLASS_NAMES, required: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    probabilities: { type: Map, of: Number, default: {} },
    urgency: { type: String, enum: ["high", "normal"], required: true },
    needsSpecialistReview: { type: Boolean, required: true },
    gradCam: { type: GradCamSchema, required: true },
    gradCamImageUrl: { type: String },
    imagePreview: { type: String },
    inferenceSource: {
      type: String,
      enum: ["densenet121-service", "densenet121-fallback"],
      required: true,
    },
    notes: { type: String, default: "", maxlength: 4000 },
  },
  { timestamps: true }
);

ScanSchema.index({ userId: 1, createdAt: -1 });

export type ScanDoc = InferSchemaType<typeof ScanSchema> & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const Scan: Model<ScanDoc> =
  (models.Scan as Model<ScanDoc>) || model<ScanDoc>("Scan", ScanSchema);

export function serializeScan(doc: ScanDoc): ScanRecord {
  const probs =
    doc.probabilities instanceof Map
      ? Object.fromEntries(doc.probabilities)
      : ((doc.probabilities as unknown as Record<string, number>) ?? {});
  return {
    id: doc._id.toString(),
    caseLabel: doc.caseLabel,
    fileName: doc.fileName,
    fileSize: doc.fileSize,
    mimeType: doc.mimeType,
    predictedClass: doc.predictedClass as ScanRecord["predictedClass"],
    confidence: doc.confidence,
    probabilities: probs,
    urgency: doc.urgency as ScanRecord["urgency"],
    needsSpecialistReview: doc.needsSpecialistReview,
    gradCam: {
      x: doc.gradCam.x,
      y: doc.gradCam.y,
      radius: doc.gradCam.radius,
      intensity: doc.gradCam.intensity,
    },
    gradCamImageUrl: doc.gradCamImageUrl ?? undefined,
    imagePreview: doc.imagePreview ?? undefined,
    inferenceSource: doc.inferenceSource as ScanRecord["inferenceSource"],
    notes: doc.notes ?? "",
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}
