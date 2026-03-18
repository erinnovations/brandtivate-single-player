import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const project: any = await ProjectModel.findById(projectId).lean();

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json(project);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const project: any = await ProjectModel.findById(projectId).lean();

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const body = await request.json();
  const { path, value } = body as { path: string; value: unknown };

  if (typeof path !== "string" || path.length === 0) {
    return NextResponse.json(
      { error: "path must be a non-empty string" },
      { status: 400 }
    );
  }

  // Build the MongoDB update path under the "content" field
  // The schema-renderer sends paths like "segments" which maps
  // to "content.segments" in the project document
  const { searchParams } = request.nextUrl;
  const section = searchParams.get("section");
  const updatePath = section ? `${section}.${path}` : path;

  if (value === null || value === undefined) {
    await ProjectModel.updateOne(
      { _id: projectId },
      { $unset: { [updatePath]: "" } }
    );
  } else {
    await ProjectModel.updateOne(
      { _id: projectId },
      { $set: { [updatePath]: value } }
    );
  }

  revalidateTag(`project-${projectId}`, "default");
  revalidateTag("projects", "default");

  return NextResponse.json({ ok: true });
}
