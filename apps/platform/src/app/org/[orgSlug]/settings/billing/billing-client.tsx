"use client";

import { Button } from "@brandtivate/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const CREDIT_PACKS = [
  { credits: 100, id: "prod_U9SQRirMIDlPQx", label: "100 Credits", price: "$5" },
  { credits: 500, id: "prod_U9SRvK1zpuhQsr", label: "500 Credits", price: "$40" },
  { credits: 1000, id: "prod_U9SRMLC76WEM5y", label: "1,000 Credits", price: "$70" },
];

interface Transaction {
  amount: number;
  createdAt: string;
  description?: string;
  type: string;
}

interface BillingData {
  balance: number;
  total: number;
  transactions: Transaction[];
}

interface BillingClientProps {
  orgId: string;
  orgSlug: string;
}

export function BillingClient({ orgId, orgSlug }: BillingClientProps) {
  const searchParams = useSearchParams();
  const [data, setData] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [error, setError] = useState("");

  const success =
    searchParams.get("success") === "true" ||
    searchParams.get("credits_added") === "true";
  const canceled =
    searchParams.get("canceled") === "true" ||
    searchParams.get("credits_canceled") === "true";

  const fetchBilling = useCallback(async () => {
    try {
      const res = await fetch(`/api/orgs/${orgId}/billing`);
      if (res.ok) {
        const json = (await res.json()) as BillingData;
        setData(json);
      }
    } catch {
      setError("Failed to load billing data");
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    fetchBilling().catch(() => undefined);
  }, [fetchBilling]);

  async function handlePurchase(packId: string) {
    setPurchasing(packId);
    setError("");

    try {
      const res = await fetch("/api/stripe/checkout", {
        body: JSON.stringify({ orgId, orgSlug, packId }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (!res.ok) {
        const json = (await res.json()) as { error: string };
        setError(json.error || "Failed to create checkout session");
        return;
      }

      const json = (await res.json()) as { url: string };
      if (json.url) {
        window.location.href = json.url;
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setPurchasing(null);
    }
  }

  if (loading) {
    return (
      <div className="mt-6 text-muted-foreground text-sm">
        Loading billing data...
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-6">
      {success && (
        <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-green-800 text-sm dark:border-green-800 dark:bg-green-950 dark:text-green-200">
          Payment successful! Credits have been added to your balance.
        </div>
      )}
      {canceled && (
        <div className="rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-200">
          Payment was canceled.
        </div>
      )}
      {error && <p className="text-destructive text-sm">{error}</p>}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Credit Balance</CardTitle>
          <CardDescription>
            Credits are used to activate games for live events.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="font-bold text-4xl tracking-tight">
            {data?.balance ?? 0}
          </div>
          <p className="mt-1 text-muted-foreground text-sm">
            credits available
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Buy Credits</CardTitle>
          <CardDescription>
            Select a credit pack to purchase via Stripe.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {CREDIT_PACKS.map((pack) => (
              <div
                className="flex flex-col items-center gap-3 rounded-lg border p-4"
                key={pack.id}
              >
                <div className="font-semibold text-lg">{pack.label}</div>
                <div className="font-bold text-2xl text-primary">
                  {pack.price}
                </div>
                <Button
                  className="w-full"
                  disabled={purchasing !== null}
                  onClick={() => handlePurchase(pack.id)}
                  size="sm"
                >
                  {purchasing === pack.id ? "Redirecting..." : "Buy"}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Transaction History</CardTitle>
          <CardDescription>
            Recent credit transactions for your organization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data?.transactions.length ? (
            <div className="flex flex-col gap-2">
              {data.transactions.map((tx) => (
                <div
                  className="flex items-center justify-between border-b py-2 last:border-0"
                  key={`${tx.createdAt}-${tx.type}-${tx.amount}`}
                >
                  <div className="flex flex-col">
                    <span className="text-sm">{tx.description || tx.type}</span>
                    <span className="text-muted-foreground text-xs">
                      {new Date(tx.createdAt).toLocaleDateString("en-US", {
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <span
                    className={`font-medium text-sm ${
                      tx.amount > 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {tx.amount > 0 ? "+" : ""}
                    {tx.amount}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              No transactions yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
