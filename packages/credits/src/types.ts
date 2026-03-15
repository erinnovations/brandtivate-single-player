export type CreditTransactionType =
  | "activation-fee"
  | "overage"
  | "purchase"
  | "refund";

export interface CreditTransaction {
  amount: number;
  createdAt: Date;
  description?: string;
  orgId: string;
  referenceId?: string;
  type: CreditTransactionType;
}

export interface AddCreditsOptions {
  amount: number;
  description?: string;
  orgId: string;
  referenceId?: string;
  type: CreditTransactionType;
}

export interface DeductCreditsOptions {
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
