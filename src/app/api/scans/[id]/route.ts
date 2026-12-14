import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getSessionUser, handleRouteError, jsonError } from "@/lib/auth";
import { Scan, serializeScan, type ScanDoc } from "@/models/Scan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function ownedFilter(ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return { error: jsonError("Please sign in.", 401) };
  const { id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) return { error: jsonError("Scan not found.", 404) };
  return {
    filter: { _id: new Types.ObjectId(id), userId: new Types.ObjectId(user.id) },
  };
}

/** PATCH: update clinical notes and/or case label of an owned scan. */
export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const { filter, error } = await ownedFilter(ctx);
    if (error) return error;
    const body = (await req.json().catch(() => ({}))) as {
      notes?: string;
      caseLabel?: string;
    };
    const update: Record<string, string> = {};
    if (typeof body.notes === "string") update.notes = body.notes.slice(0, 4000);
    if (typeof body.caseLabel === "string" && body.caseLabel.trim()) {
      update.caseLabel = body.caseLabel.trim().slice(0, 80);
    }
    if (!Object.keys(update).length) return jsonError("Nothing to update.", 400);

    await connectDB();
    const doc = await Scan.findOneAndUpdate(filter, { $set: update }, { new: true }).lean<ScanDoc>();
    if (!doc) return jsonError("Scan not found.", 404);
    return NextResponse.json({ scan: serializeScan(doc) });
  } catch (err) {
    return handleRouteError(err);
  }
}

/** DELETE: remove an owned scan record. */
export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const { filter, error } = await ownedFilter(ctx);
    if (error) return error;
    await connectDB();
    const res = await Scan.deleteOne(filter);
    if (!res.deletedCount) return jsonError("Scan not found.", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
