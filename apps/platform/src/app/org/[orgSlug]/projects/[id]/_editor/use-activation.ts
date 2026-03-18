"use client";

import { useCallback, useEffect, useState } from "react";

import { useFetch } from "../../../../../../hooks/use-fetch";
import type { ActivationData } from "./types";

interface UseActivationOptions {
  initialBalance: number;
  orgId: string;
  orgSlug: string;
  projectId: string;
  projectStatus: string;
}

export function useActivation({
  initialBalance,
  orgId,
  orgSlug,
  projectId,
  projectStatus: initialStatus,
}: UseActivationOptions) {
  const [activation, setActivation] = useState<ActivationData | null>(null);
  const [creditBalance, setCreditBalance] = useState(initialBalance);
  const [showActivateDialog, setShowActivateDialog] = useState(false);
  const [activating, setActivating] = useState(false);
  const [activateOverage, setActivateOverage] = useState(false);
  const [activateAutoRenew, setActivateAutoRenew] = useState(false);
  const [activationError, setActivationError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [renewing, setRenewing] = useState(false);

  // Fetch current activation on mount
  const { data: activationData } = useFetch<{
    activation: ActivationData | null;
  }>(`/api/activations?projectId=${projectId}`);
  useEffect(() => {
    if (activationData) {
      setActivation(activationData.activation);
    }
  }, [activationData]);

  const projectStatus = activation?.status === "active" ? "active" : initialStatus;

  // Check for credits_added query param (returning from Stripe)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("credits_added") === "true") {
      fetch(`/api/orgs/${orgId}/billing`)
        .then((res) => res.json())
        .then((data: { balance: number }) => {
          setCreditBalance(data.balance);
        })
        .catch(() => undefined);
      const url = new URL(window.location.href);
      url.searchParams.delete("credits_added");
      window.history.replaceState({}, "", url.toString());
    }
  }, [orgId]);

  const handleActivate = useCallback(async () => {
    setActivating(true);
    setActivationError("");
    try {
      const res = await fetch("/api/activations", {
        body: JSON.stringify({
          autoRenewEnabled: activateAutoRenew,
          overageEnabled: activateOverage,
          projectId,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (res.status === 402) {
        setActivationError("Insufficient credits. Please purchase more.");
        return;
      }

      if (!res.ok) {
        const json = (await res.json()) as { error: string };
        setActivationError(json.error || "Failed to activate");
        return;
      }

      const json = (await res.json()) as {
        activation: ActivationData;
        balance: number;
      };
      setActivation(json.activation);
      setCreditBalance(json.balance);
      setShowActivateDialog(false);
    } catch {
      setActivationError("Something went wrong");
    } finally {
      setActivating(false);
    }
  }, [activateAutoRenew, activateOverage, projectId]);

  const handleCancel = useCallback(async () => {
    if (!activation) {
      return;
    }
    setCancelling(true);
    try {
      const res = await fetch(`/api/activations/${activation._id}`, {
        body: JSON.stringify({ action: "cancel" }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      });
      if (res.ok) {
        setActivation(null);
      }
    } catch {
      // Ignore
    } finally {
      setCancelling(false);
    }
  }, [activation]);

  const handleRenew = useCallback(async () => {
    if (!activation) {
      return;
    }
    setRenewing(true);
    try {
      const res = await fetch(`/api/activations/${activation._id}`, {
        body: JSON.stringify({ action: "renew" }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      });
      if (res.status === 402) {
        setActivationError("Insufficient credits for renewal.");
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as {
          balance: number;
          expiresAt: string;
        };
        setCreditBalance(json.balance);
        setActivation((prev) =>
          prev ? { ...prev, expiresAt: json.expiresAt, playCount: 0 } : prev
        );
      }
    } catch {
      // Ignore
    } finally {
      setRenewing(false);
    }
  }, [activation]);

  const handleBuyCredits = useCallback(
    async (packId: string) => {
      try {
        const res = await fetch("/api/stripe/checkout", {
          body: JSON.stringify({
            orgId,
            orgSlug,
            packId,
            projectId,
            returnTo: `/org/${orgSlug}/projects/${projectId}`,
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
        if (res.ok) {
          const json = (await res.json()) as { url: string };
          if (json.url) {
            window.location.href = json.url;
          }
        }
      } catch {
        // Ignore
      }
    },
    [orgId, orgSlug, projectId]
  );

  const openActivateDialog = useCallback(() => {
    setActivationError("");
    setShowActivateDialog(true);
  }, []);

  return {
    activateAutoRenew,
    activateOverage,
    activating,
    activation,
    activationError,
    cancelling,
    creditBalance,
    handleActivate,
    handleBuyCredits,
    handleCancel,
    handleRenew,
    openActivateDialog,
    projectStatus,
    renewing,
    setActivateAutoRenew,
    setActivateOverage,
    setShowActivateDialog,
    showActivateDialog,
  };
}
