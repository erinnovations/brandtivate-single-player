import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { revalidateTag } from "next/cache";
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

  const hasRole = await clerkAdapter.checkRole(
    orgId,
    session.userId,
    "operator"
  );
  if (!hasRole) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const dbOrg: any = await Org.findOne({ clerkOrgId: orgId }).lean();
  if (!dbOrg) {
    return NextResponse.json({ error: "Org not found" }, { status: 404 });
  }

  const { searchParams } = request.nextUrl;
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose query filter
  const filter: Record<string, any> = { orgId: dbOrg._id };
  if (status && status !== "all") {
    filter.status = status;
  }
  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  const projects = await ProjectModel.find(filter)
    .sort({ updatedAt: -1 })
    .lean();

  return NextResponse.json(projects);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orgId } = await params;

  const hasRole = await clerkAdapter.checkRole(
    orgId,
    session.userId,
    "creator"
  );
  if (!hasRole) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const dbOrg: any = await Org.findOne({ clerkOrgId: orgId }).lean();
  if (!dbOrg) {
    return NextResponse.json({ error: "Org not found" }, { status: 404 });
  }

  const body = await request.json();
  const { gameId, name, mode } = body as {
    gameId: string;
    mode: string;
    name: string;
  };

  if (!(gameId && name && mode)) {
    return NextResponse.json(
      { error: "gameId, name, and mode are required" },
      { status: 400 }
    );
  }

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  const project = await ProjectModel.create({
    audio: {},
    content: body.content ?? {},
    gameId,
    locale: "en",
    mode,
    name,
    orgId: dbOrg._id,
    settings: body.settings ?? {},
    status: "draft",
    theme: body.theme ?? {},
  });

  revalidateTag(`projects-${String(dbOrg._id)}`, "default");

  return NextResponse.json(
    { _id: String(project._id), gameId, name, status: "draft" },
    { status: 201 }
  );
}
