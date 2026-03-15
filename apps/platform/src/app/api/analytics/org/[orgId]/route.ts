import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Activation } from "@brandtivate/db/schemas/activation";
import { Organization } from "@brandtivate/db/schemas/organization";
import { PlayerSession } from "@brandtivate/db/schemas/player-session";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../../lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orgId } = await params;

  const { searchParams } = request.nextUrl;
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const OrgModel = Organization as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const org: any = await OrgModel.findOne({ clerkOrgId: orgId }).lean();

  if (!org) {
    return NextResponse.json(
      { error: "Organization not found" },
      { status: 404 }
    );
  }

  const dbOrgId = String(org._id);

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

  return NextResponse.json({
    creditUsageOverTime,
    playsOverTime,
    projectStats,
    totalPlays,
  });
}
