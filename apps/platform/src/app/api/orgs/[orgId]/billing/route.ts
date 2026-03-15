import { clerkAdapter } from "@brandtivate/auth/clerk";
import {
  checkBalance,
  getTransactionHistory,
} from "@brandtivate/credits/credits";
import { connectDb } from "@brandtivate/db/connection";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orgId } = await params;

  await connectDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  const org = await Org.findOne({ clerkOrgId: orgId })
    .select("_id creditBalance")
    .lean();

  if (!org) {
    return NextResponse.json({ error: "Org not found" }, { status: 404 });
  }

  const mongoOrgId = String((org as { _id: { toString(): string } })._id);

  const searchParams = request.nextUrl.searchParams;
  const limit = Number.parseInt(searchParams.get("limit") ?? "50", 10);
  const offset = Number.parseInt(searchParams.get("offset") ?? "0", 10);

  const [balance, history] = await Promise.all([
    checkBalance(mongoOrgId),
    getTransactionHistory({ limit, offset, orgId: mongoOrgId }),
  ]);

  return NextResponse.json({
    balance,
    total: history.total,
    transactions: history.transactions,
  });
}
