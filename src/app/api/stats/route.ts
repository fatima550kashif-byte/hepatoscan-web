import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getSessionUser, handleRouteError, jsonError } from "@/lib/auth";
import type { ScanStats } from "@/lib/types";
import { Scan } from "@/models/Scan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET: aggregate case statistics for the authenticated user. */
export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return jsonError("Please sign in.", 401);
    await connectDB();

    const userId = new Types.ObjectId(user.id);
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - 13);

    const [agg] = await Scan.aggregate<{
      totals: { total: number; high: number; review: number; avg: number }[];
      byClass: { _id: string; count: number }[];
      timeline: { _id: string; count: number }[];
    }>([
      { $match: { userId } },
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                high: { $sum: { $cond: [{ $eq: ["$urgency", "high"] }, 1, 0] } },
                review: { $sum: { $cond: ["$needsSpecialistReview", 1, 0] } },
                avg: { $avg: "$confidence" },
              },
            },
          ],
          byClass: [{ $group: { _id: "$predictedClass", count: { $sum: 1 } } }],
          timeline: [
            { $match: { createdAt: { $gte: since } } },
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

    const totals = agg?.totals[0] ?? { total: 0, high: 0, review: 0, avg: 0 };
    const counts = new Map((agg?.timeline ?? []).map((t) => [t._id, t.count]));
    const timeline: ScanStats["timeline"] = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(since);
      d.setUTCDate(since.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      timeline.push({ date: key, count: counts.get(key) ?? 0 });
    }

    const stats: ScanStats = {
      total: totals.total,
      highUrgency: totals.high,
      normalReview: totals.total - totals.high,
      specialistReview: totals.review,
      averageConfidence: Number((totals.avg ?? 0).toFixed(4)),
      byClass: Object.fromEntries((agg?.byClass ?? []).map((c) => [c._id, c.count])),
      timeline,
    };
    return NextResponse.json({ stats });
  } catch (err) {
    return handleRouteError(err);
  }
}
