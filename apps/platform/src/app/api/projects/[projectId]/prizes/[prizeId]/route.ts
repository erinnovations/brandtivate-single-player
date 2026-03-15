import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Prize } from "@brandtivate/db/schemas/prize";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../../../lib/db";

interface RouteParams {
  params: Promise<{ prizeId: string; projectId: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { prizeId, projectId } = await params;
  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const PrizeModel = Prize as Model<any>;
  const prize = await PrizeModel.findOne({
    _id: prizeId,
    projectId,
  });

  if (!prize) {
    return NextResponse.json({ error: "Prize not found" }, { status: 404 });
  }

  const body = await request.json();
  const allowedFields = [
    "name",
    "type",
    "image",
    "stock",
    "stockUsed",
    "couponCodes",
    "active",
  ];

  const updates: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (key in body) {
      updates[key] = body[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 }
    );
  }

  const updated = await PrizeModel.findByIdAndUpdate(
    prizeId,
    { $set: updates },
    { new: true }
  ).lean();

  return NextResponse.json({
    // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
    ...(updated as any),
    _id: String(prizeId),
    projectId: String(projectId),
  });
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { prizeId, projectId } = await params;
  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const PrizeModel = Prize as Model<any>;
  const result = await PrizeModel.deleteOne({
    _id: prizeId,
    projectId,
  });

  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "Prize not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
