import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Activation } from "@brandtivate/db/schemas/activation";
import { PlayerSession } from "@brandtivate/db/schemas/player-session";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../../lib/db";

type TimeInterval = "1d" | "1h" | "15m" | "5m";

const INTERVAL_MINUTES: Record<TimeInterval, number | null> = {
  "1d": null,
  "1h": 60,
  "15m": 15,
  "5m": 5,
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  const { searchParams } = request.nextUrl;
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const rawInterval = searchParams.get("interval") || "1d";
  const interval: TimeInterval =
    rawInterval in INTERVAL_MINUTES ? (rawInterval as TimeInterval) : "1d";

  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const project: any = await ProjectModel.findById(projectId)
    .select("orgId name")
    .lean();

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  // Build date filter for player sessions
  // biome-ignore lint/suspicious/noExplicitAny: dynamic filter object
  const dateFilter: any = {};
  if (from) {
    dateFilter.$gte = new Date(from);
  }
  if (to) {
    dateFilter.$lte = new Date(to);
  }

  // biome-ignore lint/suspicious/noExplicitAny: dynamic filter object
  const sessionFilter: any = { projectId };
  if (from || to) {
    sessionFilter.playedAt = dateFilter;
  }

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const SessionModel = PlayerSession as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;

  const [sessions, activations] = await Promise.all([
    SessionModel.find(sessionFilter).sort({ playedAt: 1 }).lean(),
    ActivationModel.find({ projectId }).sort({ createdAt: -1 }).lean(),
  ]);

  // Total plays
  const totalPlays = sessions.length;

  // Single pass: collect unique emails, time buckets, and prize distribution
  const emailSet = new Set<string>();
  let hasLeadData = 0;
  const playsByBucket: Record<string, number> = {};
  const prizeMap: Record<string, number> = {};
  const bucketMinutes = INTERVAL_MINUTES[interval];

  for (const s of sessions) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    const sess = s as any;

    // Emails
    if (sess.leadData?.email) {
      emailSet.add(sess.leadData.email);
      hasLeadData++;
    }

    // Time bucket
    const date = new Date(sess.playedAt);
    let bucketKey: string;
    if (bucketMinutes == null) {
      bucketKey = date.toISOString().slice(0, 10);
    } else {
      const bucketMs =
        Math.floor(date.getTime() / (bucketMinutes * 60_000)) *
        (bucketMinutes * 60_000);
      bucketKey = new Date(bucketMs).toISOString();
    }
    playsByBucket[bucketKey] = (playsByBucket[bucketKey] ?? 0) + 1;

    // Prize
    const prizeName =
      sess.outcome?.prizeName || sess.outcome?.label || "No Prize";
    prizeMap[prizeName] = (prizeMap[prizeName] ?? 0) + 1;
  }

  const uniquePlayers = emailSet.size || totalPlays;
  const leadCaptureRate =
    totalPlays > 0 ? Math.round((hasLeadData / totalPlays) * 100) : 0;
  const playsOverTime = Object.entries(playsByBucket).map(([date, plays]) => ({
    date,
    plays,
  }));
  const prizeDistribution = Object.entries(prizeMap).map(([name, count]) => ({
    count,
    name,
  }));

  // Per-activation stats
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped docs
  const activationStats = activations.map((a: any) => {
    const overage = Math.max(0, a.playCount - a.includedPlays);
    const startsAt = new Date(a.startsAt);
    const expiresAt = new Date(a.expiresAt);
    const durationMs = expiresAt.getTime() - startsAt.getTime();
    const hours = Math.round(durationMs / (1000 * 60 * 60));

    return {
      _id: String(a._id),
      activeHours: hours,
      expiresAt: expiresAt.toISOString(),
      includedPlays: a.includedPlays,
      overage,
      playCount: a.playCount,
      startsAt: startsAt.toISOString(),
      status: a.status,
    };
  });

  return NextResponse.json({
    activationStats,
    leadCaptureRate,
    playsOverTime,
    prizeDistribution,
    totalPlays,
    uniquePlayers,
  });
}
