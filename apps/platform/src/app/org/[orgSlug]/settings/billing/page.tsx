import { clerkAdapter } from "@brandtivate/auth/clerk";
import {
  checkBalance,
  getTransactionHistory,
} from "@brandtivate/credits/credits";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { ensureDb } from "../../../../../lib/db";
import { BillingClient } from "./billing-client";

export default async function BillingPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  await connection();
  const { orgSlug } = await params;
  const session = await clerkAdapter.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const orgs = await clerkAdapter.listUserOrgs(session.userId);
  const clerkOrg = orgs.find((o) => o.slug === orgSlug);

  if (!clerkOrg) {
    redirect("/");
  }

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  const org = await Org.findOne({ clerkOrgId: clerkOrg.id })
    .select("_id creditBalance")
    .lean();

  if (!org) {
    redirect("/");
  }

  const mongoOrgId = String((org as { _id: { toString(): string } })._id);

  const [balance, history] = await Promise.all([
    checkBalance(mongoOrgId),
    getTransactionHistory({ limit: 50, offset: 0, orgId: mongoOrgId }),
  ]);

  const transactions = history.transactions.map((tx) => ({
    amount: tx.amount,
    createdAt: tx.createdAt.toISOString(),
    description: tx.description,
    type: tx.type,
  }));

  return (
    <div className="max-w-3xl">
      <h1 className="font-semibold text-2xl tracking-tight">Billing</h1>
      <p className="mt-1 text-muted-foreground">
        Manage your credit balance and purchase history.
      </p>
      <BillingClient
        balance={balance}
        orgId={clerkOrg.id}
        orgSlug={orgSlug}
        transactions={transactions}
      />
    </div>
  );
}
