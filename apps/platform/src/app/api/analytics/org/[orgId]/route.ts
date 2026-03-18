import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

import { fetchOrgAnalytics } from "../../../../../lib/analytics";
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

  const result = await fetchOrgAnalytics(dbOrgId, {
    from: from ?? undefined,
    to: to ?? undefined,
  });

  return NextResponse.json(result);
}
