export const CREDIT_TRANSACTION_TYPES = [
  "activation-fee",
  "overage",
  "purchase",
  "refund",
] as const;

export type CreditTransactionType = (typeof CREDIT_TRANSACTION_TYPES)[number];

export interface CreditOperationOptions {
  amount: number;
  description?: string;
  orgId: string;
  referenceId?: string;
  type: CreditTransactionType;
}

export interface TransactionHistoryOptions {
  limit?: number;
  offset?: number;
  orgId: string;
  type?: CreditTransactionType;
}
