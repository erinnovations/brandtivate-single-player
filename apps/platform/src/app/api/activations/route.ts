import { clerkAdapter } from "@brandtivate/auth/clerk";
import { checkBalance, deductCredits } from "@brandtivate/credits/credits";
import { Activation } from "@brandtivate/db/schemas/activation";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../lib/db";

const BASE_FEE_CREDITS = 50;
const INCLUDED_PLAYS = 500;
const ACTIVATION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export async function POST(request: NextRequest) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    autoRenewEnabled?: boolean;
    overageEnabled?: boolean;
    projectId: string;
  };

  const { autoRenewEnabled, overageEnabled, projectId } = body;

  if (!projectId) {
    return NextResponse.json({ error: "Missing projectId" }, { status: 400 });
  }

  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const project: any = await ProjectModel.findById(projectId).lean();

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (project.status === "active") {
    return NextResponse.json(
      { error: "Project is already active" },
      { status: 400 }
    );
  }

  const orgId = String(project.orgId);

  // Check balance
  const balance = await checkBalance(orgId);
  if (balance < BASE_FEE_CREDITS) {
    return NextResponse.json(
      {
        balance,
        error: "Insufficient credits",
        required: BASE_FEE_CREDITS,
      },
      { status: 402 }
    );
  }

  // Deduct credits
  const { balance: newBalance } = await deductCredits({
    amount: BASE_FEE_CREDITS,
    description: `Activation fee for project "${project.name}"`,
    orgId,
    referenceId: projectId,
    type: "activation-fee",
  });

  // Create activation record
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ACTIVATION_DURATION_MS);

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;
  const activation = await ActivationModel.create({
    autoRenewEnabled: autoRenewEnabled ?? false,
    baseFeeCredits: BASE_FEE_CREDITS,
    expiresAt,
    includedPlays: INCLUDED_PLAYS,
    overageEnabled: overageEnabled ?? false,
    playCount: 0,
    projectId,
    startsAt: now,
    status: "active",
  });

  // Update project status to active
  await ProjectModel.updateOne(
    { _id: projectId },
    { $set: { status: "active" } }
  );

  revalidateTag(`project-${projectId}`, "default");
  revalidateTag("projects", "default");
  revalidateTag(`analytics-project-${projectId}`, "default");

  return NextResponse.json({
    activation: {
      _id: String(activation._id),
      autoRenewEnabled: activation.autoRenewEnabled,
      baseFeeCredits: activation.baseFeeCredits,
      expiresAt: activation.expiresAt.toISOString(),
      includedPlays: activation.includedPlays,
      overageEnabled: activation.overageEnabled,
      playCount: activation.playCount,
      startsAt: activation.startsAt.toISOString(),
      status: activation.status,
    },
    balance: newBalance,
  });
}

export async function GET(request: NextRequest) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const projectId = searchParams.get("projectId");

  if (!projectId) {
    return NextResponse.json({ error: "Missing projectId" }, { status: 400 });
  }

  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const activation: any = await ActivationModel.findOne({
    projectId,
    status: "active",
  })
    .sort({ createdAt: -1 })
    .lean();

  if (!activation) {
    return NextResponse.json({ activation: null });
  }

  return NextResponse.json({
    activation: {
      _id: String(activation._id),
      autoRenewEnabled: activation.autoRenewEnabled,
      baseFeeCredits: activation.baseFeeCredits,
      expiresAt: new Date(activation.expiresAt).toISOString(),
      includedPlays: activation.includedPlays,
      overageEnabled: activation.overageEnabled,
      playCount: activation.playCount,
      startsAt: new Date(activation.startsAt).toISOString(),
      status: activation.status,
    },
  });
}
