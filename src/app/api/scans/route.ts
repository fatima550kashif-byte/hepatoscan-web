import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getSessionUser, handleRouteError, jsonError } from "@/lib/auth";
import { runInference } from "@/lib/inference";
import { CONFIDENCE_THRESHOLD, urgencyFor } from "@/lib/types";
import { Scan, serializeScan, type ScanDoc } from "@/models/Scan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_PREVIEW_CHARS = 400_000;

/** GET: the authenticated user's scan history, newest first. */
export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return jsonError("Please sign in to view case history.", 401);
    await connectDB();
    const docs = await Scan.find({ userId: new Types.ObjectId(user.id) })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean<ScanDoc[]>();
    return NextResponse.json({ scans: docs.map(serializeScan) });
  } catch (err) {
    return handleRouteError(err);
  }
}

/** POST: upload a 2D liver scan, run inference, persist the triage record. */
export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return jsonError("Please sign in to analyse scans.", 401);

    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return jsonError("No scan image was provided.", 400);
    if (!ALLOWED_TYPES.includes(file.type)) {
      return jsonError("Unsupported file type. Upload a PNG, JPEG or WebP image.", 415);
    }
    if (file.size > MAX_BYTES) return jsonError("File exceeds the 8 MB limit.", 413);

    const caseLabelRaw = String(form?.get("caseLabel") ?? "").trim();
    const notes = String(form?.get("notes") ?? "").slice(0, 4000);
    const preview = String(form?.get("preview") ?? "");
    const imagePreview =
      preview.startsWith("data:image/") && preview.length <= MAX_PREVIEW_CHARS
        ? preview
        : undefined;

    const result = await runInference(file);

    await connectDB();
    const count = await Scan.countDocuments({ userId: new Types.ObjectId(user.id) });
    const caseLabel =
      caseLabelRaw.slice(0, 80) || `Case ${String(count + 1).padStart(3, "0")}`;

    const doc = await Scan.create({
      userId: new Types.ObjectId(user.id),
      caseLabel,
      fileName: file.name.slice(0, 200),
      fileSize: file.size,
      mimeType: file.type,
      predictedClass: result.predictedClass,
      confidence: result.confidence,
      probabilities: result.probabilities,
      urgency: urgencyFor(result.predictedClass),
      needsSpecialistReview: result.confidence < CONFIDENCE_THRESHOLD,
      gradCam: result.gradCam,
      gradCamImageUrl: result.gradCamImageUrl,
      imagePreview,
      inferenceSource: result.inferenceSource,
      notes,
    });

    return NextResponse.json(
      { scan: serializeScan(doc.toObject() as ScanDoc) },
      { status: 201 }
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
