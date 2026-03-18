import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

import { ensureDb } from "../../../../../lib/db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orgId } = await params;

  const hasRole = await clerkAdapter.checkRole(orgId, session.userId, "admin");
  if (!hasRole) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    backgroundColor?: string;
    backgroundImage?: string;
    logo?: string;
    primaryColor?: string;
    secondaryColor?: string;
  };

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;

  const update: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    update[`branding.${key}`] = value;
  }

  const org = await Org.findOneAndUpdate(
    { clerkOrgId: orgId },
    { $set: update },
    { new: true }
  ).lean();

  if (!org) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag(`org-${orgId}`, "default");

  return NextResponse.json(org);
}
