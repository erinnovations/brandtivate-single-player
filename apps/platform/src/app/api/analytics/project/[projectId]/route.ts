import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

import {
  fetchProjectAnalytics,
  INTERVAL_MINUTES,
  type TimeInterval,
} from "../../../../../lib/analytics";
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

  const result = await fetchProjectAnalytics(projectId, {
    from: from ?? undefined,
    interval,
    to: to ?? undefined,
  });

  return NextResponse.json(result);
}
