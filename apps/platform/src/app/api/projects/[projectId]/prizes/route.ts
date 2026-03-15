import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Prize } from "@brandtivate/db/schemas/prize";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../../lib/db";

interface RouteParams {
  params: Promise<{ projectId: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;
  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const PrizeModel = Prize as Model<any>;
  const prizes = await PrizeModel.find({ projectId })
    .sort({ createdAt: 1 })
    .lean();

  // Serialize ObjectIds to strings
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped docs
  const serialized = prizes.map((p: any) => ({
    ...p,
    _id: String(p._id),
    projectId: String(p.projectId),
  }));

  return NextResponse.json(serialized);
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;
  await ensureDb();

  // Verify project exists
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  const project = await ProjectModel.findById(projectId).lean();
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const body = await request.json();
  const { active, couponCodes, image, name, stock, type } = body as {
    active?: boolean;
    couponCodes?: string[];
    image?: string;
    name: string;
    stock?: number;
    type: "physical" | "virtual";
  };

  if (!(name && type)) {
    return NextResponse.json(
      { error: "name and type are required" },
      { status: 400 }
    );
  }

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const PrizeModel = Prize as Model<any>;
  const prize = await PrizeModel.create({
    active: active ?? true,
    couponCodes: couponCodes ?? [],
    image,
    name,
    projectId,
    stock,
    stockUsed: 0,
    type,
  });

  return NextResponse.json(
    {
      ...prize.toObject(),
      _id: String(prize._id),
      projectId: String(prize.projectId),
    },
    { status: 201 }
  );
}
