import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Activation } from "@brandtivate/db/schemas/activation";
import { PlayerSession } from "@brandtivate/db/schemas/player-session";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../../../lib/db";

function escapeCsvField(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function toCsvRow(fields: string[]): string {
  return fields.map((f) => escapeCsvField(f)).join(",");
}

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
  const type = searchParams.get("type") ?? "sessions";
  const activationId = searchParams.get("activationId");

  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const project: any = await ProjectModel.findById(projectId)
    .select("orgId name")
    .lean();

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (type === "activations") {
    return exportActivations(projectId, project.name);
  }

  return exportSessions(projectId, project.name, from, to, activationId);
}

async function exportSessions(
  projectId: string,
  projectName: string,
  from: string | null,
  to: string | null,
  activationId: string | null
): Promise<Response> {
  // biome-ignore lint/suspicious/noExplicitAny: dynamic filter object
  const filter: any = { projectId };

  if (activationId) {
    filter.activationId = activationId;
  }

  if (from || to) {
    // biome-ignore lint/suspicious/noExplicitAny: dynamic filter object
    const dateFilter: any = {};
    if (from) {
      dateFilter.$gte = new Date(from);
    }
    if (to) {
      dateFilter.$lte = new Date(to);
    }
    filter.playedAt = dateFilter;
  }

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const SessionModel = PlayerSession as Model<any>;
  const sessions = await SessionModel.find(filter).sort({ playedAt: 1 }).lean();

  const header = [
    "Name",
    "Email",
    "Phone",
    "Company",
    "Played At",
    "Outcome",
    "Prize Won",
  ];

  const rows = [toCsvRow(header)];
  for (const s of sessions) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() untyped
    const sess = s as any;
    const prize = sess.outcome?.prizeName ?? sess.outcome?.label ?? "";
    const outcome = sess.outcome ? JSON.stringify(sess.outcome) : "";

    rows.push(
      toCsvRow([
        sess.leadData?.name ?? "",
        sess.leadData?.email ?? "",
        sess.leadData?.phone ?? "",
        sess.leadData?.company ?? "",
        new Date(sess.playedAt).toISOString(),
        outcome,
        prize,
      ])
    );
  }

  const csv = rows.join("\n");
  const safe = projectName.replace(/[^a-zA-Z0-9-_]/g, "_");
  const ts = new Date().toISOString().slice(0, 10);
  const filename = `${safe}_sessions_${ts}.csv`;

  return new Response(csv, {
    headers: {
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Type": "text/csv; charset=utf-8",
    },
  });
}

async function exportActivations(
  projectId: string,
  projectName: string
): Promise<Response> {
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;
  const activations = await ActivationModel.find({ projectId })
    .sort({ createdAt: -1 })
    .lean();

  const header = [
    "Started",
    "Expired",
    "Duration (hours)",
    "Plays",
    "Included Plays",
    "Overage",
    "Base Fee Credits",
    "Status",
  ];

  const rows = [toCsvRow(header)];
  for (const a of activations) {
    // biome-ignore lint/suspicious/noExplicitAny: lean() untyped
    const act = a as any;
    const startsAt = new Date(act.startsAt);
    const expiresAt = new Date(act.expiresAt);
    const ms = expiresAt.getTime() - startsAt.getTime();
    const hours = Math.round(ms / (1000 * 60 * 60));
    const overage = Math.max(0, act.playCount - act.includedPlays);

    rows.push(
      toCsvRow([
        startsAt.toISOString(),
        expiresAt.toISOString(),
        String(hours),
        String(act.playCount),
        String(act.includedPlays),
        String(overage),
        String(act.baseFeeCredits),
        act.status,
      ])
    );
  }

  const csv = rows.join("\n");
  const safe = projectName.replace(/[^a-zA-Z0-9-_]/g, "_");
  const ts = new Date().toISOString().slice(0, 10);
  const filename = `${safe}_activations_${ts}.csv`;

  return new Response(csv, {
    headers: {
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Type": "text/csv; charset=utf-8",
    },
  });
}
