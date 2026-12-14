/** Shared domain types for HepatoScan (client and server safe). */

export const CLASS_NAMES = [
  "Angiosarcoma",
  "Cholangiocarcinoma",
  "Healthy",
  "Hemangioma",
  "Hepatocellular Carcinoma",
] as const;

export type ConditionName = (typeof CLASS_NAMES)[number];

export type Urgency = "high" | "normal";

export interface GradCamFocus {
  /** Normalised 0..1 coordinates of the activation centre on the image. */
  x: number;
  y: number;
  /** Normalised 0..1 radius of the main activation. */
  radius: number;
  /** 0..1 peak activation intensity. */
  intensity: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface ScanRecord {
  id: string;
  caseLabel: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  predictedClass: ConditionName;
  confidence: number;
  probabilities: Record<string, number>;
  urgency: Urgency;
  needsSpecialistReview: boolean;
  gradCam: GradCamFocus;
  gradCamImageUrl?: string;
  imagePreview?: string;
  inferenceSource: "densenet121-service" | "densenet121-fallback";
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScanStats {
  total: number;
  highUrgency: number;
  normalReview: number;
  specialistReview: number;
  averageConfidence: number;
  byClass: Record<string, number>;
  timeline: { date: string; count: number }[];
}

/** Confidence below this value is flagged for specialist review. */
export const CONFIDENCE_THRESHOLD = 0.7;

export const HIGH_URGENCY_CLASSES: ConditionName[] = [
  "Angiosarcoma",
  "Cholangiocarcinoma",
  "Hepatocellular Carcinoma",
];

export function urgencyFor(name: ConditionName): Urgency {
  return HIGH_URGENCY_CLASSES.includes(name) ? "high" : "normal";
}
