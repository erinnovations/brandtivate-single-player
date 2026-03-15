import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Activation } from "@brandtivate/db/schemas/activation";
import { PlayerSession } from "@brandtivate/db/schemas/player-session";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../../lib/db";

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
  const interval = searchParams.get("interval") || "1d"; // 5m, 15m, 1h, 1d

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

  // Unique players (by email or by session count if no lead data)
  const emailSet = new Set<string>();
  let hasLeadData = 0;
  for (const s of sessions) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    const sess = s as any;
    if (sess.leadData?.email) {
      emailSet.add(sess.leadData.email);
      hasLeadData++;
    }
  }
  const uniquePlayers = emailSet.size || totalPlays;

  // Lead capture conversion rate
  const leadCaptureRate =
    totalPlays > 0 ? Math.round((hasLeadData / totalPlays) * 100) : 0;

  // Plays over time (group by interval bucket)
  function getBucketKey(date: Date, iv: string): string {
    if (iv === "1d") {
      return date.toISOString().slice(0, 10);
    }
    let minutes: number;
    if (iv === "5m") minutes = 5;
    else if (iv === "15m") minutes = 15;
    else if (iv === "1h") minutes = 60;
    else return date.toISOString().slice(0, 10);
    const ms = date.getTime();
    const bucketMs = Math.floor(ms / (minutes * 60 * 1000)) * (minutes * 60 * 1000);
    return new Date(bucketMs).toISOString();
  }

  const playsByBucket: Record<string, number> = {};
  for (const s of sessions) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    const sess = s as any;
    const key = getBucketKey(new Date(sess.playedAt), interval);
    playsByBucket[key] = (playsByBucket[key] ?? 0) + 1;
  }
  const playsOverTime = Object.entries(playsByBucket).map(([date, plays]) => ({
    date,
    plays,
  }));

  // Prize distribution breakdown
  const prizeMap: Record<string, number> = {};
  for (const s of sessions) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    const sess = s as any;
    const prizeName =
      sess.outcome?.prizeName ?? sess.outcome?.label ?? "No Prize";
    prizeMap[prizeName] = (prizeMap[prizeName] ?? 0) + 1;
  }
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
