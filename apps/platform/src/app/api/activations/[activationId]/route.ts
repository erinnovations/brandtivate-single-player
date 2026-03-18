import { clerkAdapter } from "@brandtivate/auth/clerk";
import { checkBalance, deductCredits } from "@brandtivate/credits/credits";
import { Activation } from "@brandtivate/db/schemas/activation";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../lib/db";

const ACTIVATION_DURATION_MS = 24 * 60 * 60 * 1000;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ activationId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { activationId } = await params;
  const body = (await request.json()) as { action: string };

  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const activation: any = await ActivationModel.findById(activationId).lean();

  if (!activation) {
    return NextResponse.json(
      { error: "Activation not found" },
      { status: 404 }
    );
  }

  if (body.action === "cancel") {
    await ActivationModel.updateOne(
      { _id: activationId },
      { $set: { status: "cancelled" } }
    );

    // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
    const ProjectModel = Project as Model<any>;
    await ProjectModel.updateOne(
      { _id: activation.projectId },
      { $set: { status: "draft" } }
    );

    const cancelledProjectId = String(activation.projectId);
    revalidateTag(`project-${cancelledProjectId}`, "default");
    revalidateTag("projects", "default");
    revalidateTag(`analytics-project-${cancelledProjectId}`, "default");

    return NextResponse.json({ ok: true, status: "cancelled" });
  }

  if (body.action === "renew") {
    if (activation.status !== "active") {
      return NextResponse.json(
        { error: "Can only renew active activations" },
        { status: 400 }
      );
    }

    // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
    const ProjectModel = Project as Model<any>;
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    const project: any = await ProjectModel.findById(
      activation.projectId
    ).lean();

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const orgId = String(project.orgId);
    const baseFee = activation.baseFeeCredits as number;

    const balance = await checkBalance(orgId);
    if (balance < baseFee) {
      return NextResponse.json(
        { balance, error: "Insufficient credits", required: baseFee },
        { status: 402 }
      );
    }

    const { balance: newBalance } = await deductCredits({
      amount: baseFee,
      description: `Renewal fee for project "${project.name}"`,
      orgId,
      referenceId: String(activation.projectId),
      type: "activation-fee",
    });

    const currentExpiry = new Date(activation.expiresAt);
    const newExpiry = new Date(
      Math.max(currentExpiry.getTime(), Date.now()) + ACTIVATION_DURATION_MS
    );

    await ActivationModel.updateOne(
      { _id: activationId },
      { $set: { expiresAt: newExpiry, playCount: 0 } }
    );

    const renewedProjectId = String(activation.projectId);
    revalidateTag(`analytics-project-${renewedProjectId}`, "default");

    return NextResponse.json({
      balance: newBalance,
      expiresAt: newExpiry.toISOString(),
      ok: true,
    });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
