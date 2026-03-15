import {
  type FilterQuery,
  type InferSchemaType,
  type Model,
  model,
  models,
  Schema,
} from "mongoose";
import type {
  AddCreditsOptions,
  CreditTransactionType,
  DeductCreditsOptions,
  TransactionHistoryOptions,
} from "./types";

const creditTransactionSchema = new Schema(
  {
    orgId: { type: String, required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: ["purchase", "activation-fee", "overage", "refund"],
    },
    amount: { type: Number, required: true },
    description: { type: String },
    referenceId: { type: String },
  },
  { timestamps: true }
);

creditTransactionSchema.index({ orgId: 1, createdAt: -1 });

export type CreditTransactionDoc = InferSchemaType<
  typeof creditTransactionSchema
>;

const CreditTx = (models.CreditTransaction ??
  model(
    "CreditTransaction",
    creditTransactionSchema
  )) as Model<CreditTransactionDoc>;

async function getOrgModel() {
  const { Organization } = await import("@brandtivate/db/schemas/organization");
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type workaround
  return Organization as Model<any>;
}

export async function checkBalance(orgId: string): Promise<number> {
  const Org = await getOrgModel();
  const org = await Org.findOne({ _id: orgId }).select("creditBalance").lean();
  if (!org) {
    throw new Error(`Organization not found: ${orgId}`);
  }
  return (org as { creditBalance?: number }).creditBalance ?? 0;
}

export async function addCredits(
  options: AddCreditsOptions
): Promise<{ balance: number }> {
  const { amount, description, orgId, referenceId, type } = options;

  if (amount <= 0) {
    throw new Error("Amount must be positive");
  }

  const Org = await getOrgModel();

  // Atomic increment — no read-then-write race condition
  const updated = await Org.findByIdAndUpdate(
    orgId,
    { $inc: { creditBalance: amount } },
    { new: true }
  );

  if (!updated) {
    throw new Error(`Organization not found: ${orgId}`);
  }

  await CreditTx.create({
    orgId,
    type,
    amount,
    description,
    referenceId,
  });

  return {
    balance: (updated as { creditBalance?: number }).creditBalance ?? 0,
  };
}

export async function deductCredits(
  options: DeductCreditsOptions
): Promise<{ balance: number }> {
  const { amount, description, orgId, referenceId, type } = options;

  if (amount <= 0) {
    throw new Error("Amount must be positive");
  }

  const Org = await getOrgModel();

  // Atomic decrement with balance guard — prevents overdraft race conditions
  const updated = await Org.findOneAndUpdate(
    { _id: orgId, creditBalance: { $gte: amount } },
    { $inc: { creditBalance: -amount } },
    { new: true }
  );

  if (!updated) {
    const exists = await Org.exists({ _id: orgId });
    if (!exists) {
      throw new Error(`Organization not found: ${orgId}`);
    }
    throw new Error("Insufficient credit balance");
  }

  await CreditTx.create({
    orgId,
    type,
    amount: -amount,
    description,
    referenceId,
  });

  return {
    balance: (updated as { creditBalance?: number }).creditBalance ?? 0,
  };
}

export async function getTransactionHistory(
  options: TransactionHistoryOptions
): Promise<{
  total: number;
  transactions: Array<{
    amount: number;
    createdAt: Date;
    description?: string;
    referenceId?: string;
    type: CreditTransactionType;
  }>;
}> {
  const { limit = 50, offset = 0, orgId, type } = options;

  const filter: FilterQuery<CreditTransactionDoc> = { orgId };
  if (type) {
    filter.type = type;
  }

  const [transactions, total] = await Promise.all([
    CreditTx.find(filter)
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit)
      .lean(),
    CreditTx.countDocuments(filter),
  ]);

  return {
    total,
    transactions: transactions.map((t) => ({
      amount: t.amount,
      createdAt: (t as unknown as { createdAt: Date }).createdAt,
      description: t.description ?? undefined,
      referenceId: t.referenceId ?? undefined,
      type: t.type as CreditTransactionType,
    })),
  };
}
