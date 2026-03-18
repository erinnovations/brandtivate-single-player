import { Activation } from "@brandtivate/db/schemas/activation";
import { PlayerSession } from "@brandtivate/db/schemas/player-session";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";

import { ensureDb } from "./db";

export type TimeInterval = "1d" | "1h" | "15m" | "5m";

export const INTERVAL_MINUTES: Record<TimeInterval, number | null> = {
  "1d": null,
  "1h": 60,
  "15m": 15,
  "5m": 5,
};

export interface OrgAnalyticsData {
  creditUsageOverTime: { credits: number; date: string }[];
  playsOverTime: { date: string; plays: number }[];
  projectStats: {
    _id: string;
    gameId: string;
    name: string;
    plays: number;
    status: string;
  }[];
  totalPlays: number;
}

export interface ProjectAnalyticsData {
  activationStats: {
    _id: string;
    activeHours: number;
    expiresAt: string;
    includedPlays: number;
    overage: number;
    playCount: number;
    startsAt: string;
    status: string;
  }[];
  leadCaptureRate: number;
  playsOverTime: { date: string; plays: number }[];
  prizeDistribution: { count: number; name: string }[];
  totalPlays: number;
  uniquePlayers: number;
}

export async function fetchOrgAnalytics(
  dbOrgId: string,
  options?: { from?: string; to?: string }
): Promise<OrgAnalyticsData> {
  await ensureDb();

  const from = options?.from;
  const to = options?.to;

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  const projects = await ProjectModel.find({ orgId: dbOrgId })
    .select("_id name gameId status")
    .lean();

  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped docs
  const projectIds = projects.map((p: any) => p._id);

  // Build date filter
  // biome-ignore lint/suspicious/noExplicitAny: dynamic filter object
  const dateFilter: any = {};
  if (from) {
    dateFilter.$gte = new Date(from);
  }
  if (to) {
    dateFilter.$lte = new Date(to);
  }

  // biome-ignore lint/suspicious/noExplicitAny: dynamic filter object
  const sessionFilter: any = { projectId: { $in: projectIds } };
  if (from || to) {
    sessionFilter.playedAt = dateFilter;
  }

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const SessionModel = PlayerSession as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;

  const [sessions, activations] = await Promise.all([
    SessionModel.find(sessionFilter).sort({ playedAt: 1 }).lean(),
    ActivationModel.find({ projectId: { $in: projectIds } })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  // Total plays across all projects
  const totalPlays = sessions.length;

  // Plays over time (by day)
  const playsByDay: Record<string, number> = {};
  for (const s of sessions) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    const sess = s as any;
    const day = new Date(sess.playedAt).toISOString().slice(0, 10);
    playsByDay[day] = (playsByDay[day] ?? 0) + 1;
  }
  const playsOverTime = Object.entries(playsByDay).map(([date, plays]) => ({
    date,
    plays,
  }));

  // Credit usage over time from activations
  const creditsByDay: Record<string, number> = {};
  for (const a of activations) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    const act = a as any;
    const day = new Date(act.startsAt).toISOString().slice(0, 10);
    creditsByDay[day] = (creditsByDay[day] ?? 0) + (act.baseFeeCredits ?? 0);
  }
  const creditUsageOverTime = Object.entries(creditsByDay).map(
    ([date, credits]) => ({ credits, date })
  );

  // Per-project stats
  const projectPlayCounts: Record<string, number> = {};
  for (const s of sessions) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    const sess = s as any;
    const pid = String(sess.projectId);
    projectPlayCounts[pid] = (projectPlayCounts[pid] ?? 0) + 1;
  }

  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped docs
  const projectStats = projects.map((p: any) => ({
    _id: String(p._id),
    gameId: p.gameId,
    name: p.name,
    plays: projectPlayCounts[String(p._id)] ?? 0,
    status: p.status,
  }));

  return {
    creditUsageOverTime,
    playsOverTime,
    projectStats,
    totalPlays,
  };
}

export async function fetchProjectAnalytics(
  projectId: string,
  options?: { from?: string; interval?: TimeInterval; to?: string }
): Promise<ProjectAnalyticsData> {
  await ensureDb();

  const from = options?.from;
  const to = options?.to;
  const interval: TimeInterval = options?.interval ?? "1d";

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

  return {
    activationStats,
    leadCaptureRate,
    playsOverTime,
    prizeDistribution,
    totalPlays,
    uniquePlayers,
  };
}
