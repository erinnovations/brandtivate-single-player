import { Button } from "@brandtivate/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@brandtivate/ui/components/dialog";
import { Label } from "@brandtivate/ui/components/label";
import { Switch } from "@brandtivate/ui/components/switch";
import {
  AlertTriangle,
  Clock,
  CreditCard,
  Loader2,
  Play,
  RotateCcw,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

import type { ActivationData } from "./types";

const BASE_FEE_CREDITS = 50;
const INCLUDED_PLAYS = 500;

export const CREDIT_PACKS = [
  { credits: 100, id: "pack_100", label: "100 Credits", price: "$10" },
  { credits: 500, id: "pack_500", label: "500 Credits", price: "$40" },
  {
    credits: 1000,
    id: "pack_1000",
    label: "1,000 Credits",
    price: "$70",
  },
];

export function ActivationStatusBar({
  activation,
  creditBalance,
  onRenew,
  renewing,
}: {
  activation: ActivationData;
  creditBalance: number;
  onRenew: () => void;
  renewing: boolean;
}) {
  const [timeRemaining, setTimeRemaining] = useState("");

  useEffect(() => {
    function update() {
      const now = Date.now();
      const expires = new Date(activation.expiresAt).getTime();
      const diff = expires - now;

      if (diff <= 0) {
        setTimeRemaining("Expired");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeRemaining(`${String(hours)}h ${String(minutes)}m`);
    }

    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, [activation.expiresAt]);

  const isExpired = timeRemaining === "Expired";
  const overPlays = activation.playCount > activation.includedPlays;

  return (
    <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-green-600" />
          <span className="font-medium text-green-800 text-sm dark:text-green-200">
            {isExpired ? "Activation expired" : `${timeRemaining} remaining`}
          </span>
        </div>
        <div className="h-4 w-px bg-green-300 dark:bg-green-700" />
        <div className="flex items-center gap-1.5 text-green-700 text-sm dark:text-green-300">
          <Play className="size-3.5" />
          {activation.playCount} / {activation.includedPlays} plays
          {overPlays && activation.overageEnabled && (
            <span className="ml-1 text-amber-600 text-xs">(overage)</span>
          )}
        </div>
        <div className="h-4 w-px bg-green-300 dark:bg-green-700" />
        <div className="flex items-center gap-1.5 text-green-700 text-sm dark:text-green-300">
          <CreditCard className="size-3.5" />
          {creditBalance} credits
        </div>
        {activation.autoRenewEnabled && (
          <>
            <div className="h-4 w-px bg-green-300 dark:bg-green-700" />
            <span className="text-green-600 text-xs">Auto-renew on</span>
          </>
        )}
        <div className="ml-auto">
          <Button
            disabled={renewing}
            onClick={onRenew}
            size="sm"
            variant="outline"
          >
            <RotateCcw className="mr-1.5 size-3" />
            {renewing ? "Renewing..." : "Renew (+24h)"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ActivateDialog({
  activateAutoRenew,
  activateOverage,
  activating,
  creditBalance,
  error,
  onActivate,
  onBuyCredits,
  onOpenChange,
  open,
  setActivateAutoRenew,
  setActivateOverage,
}: {
  activateAutoRenew: boolean;
  activateOverage: boolean;
  activating: boolean;
  creditBalance: number;
  error: string;
  onActivate: () => void;
  onBuyCredits: (packId: string) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  setActivateAutoRenew: (v: boolean) => void;
  setActivateOverage: (v: boolean) => void;
}) {
  const hasSufficientCredits = creditBalance >= BASE_FEE_CREDITS;

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Activate Project</DialogTitle>
          <DialogDescription>
            Activate this project for live use at your event. The activation
            lasts 24 hours.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Cost summary */}
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Base fee</span>
              <span className="font-medium text-sm">
                {BASE_FEE_CREDITS} credits
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm">Included plays</span>
              <span className="font-medium text-sm">{INCLUDED_PLAYS}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm">Duration</span>
              <span className="font-medium text-sm">24 hours</span>
            </div>
            <div className="mt-3 border-t pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Your balance</span>
                <span
                  className={`font-medium text-sm ${
                    hasSufficientCredits ? "text-green-600" : "text-destructive"
                  }`}
                >
                  {creditBalance} credits
                </span>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm" htmlFor="overage">
                  Allow overage
                </Label>
                <p className="text-muted-foreground text-xs">
                  Continue playing beyond included plays (extra credit cost)
                </p>
              </div>
              <Switch
                checked={activateOverage}
                id="overage"
                onCheckedChange={setActivateOverage}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm" htmlFor="auto-renew">
                  Auto-renew
                </Label>
                <p className="text-muted-foreground text-xs">
                  Automatically extend 24h at expiry if credits available
                </p>
              </div>
              <Switch
                checked={activateAutoRenew}
                id="auto-renew"
                onCheckedChange={setActivateAutoRenew}
              />
            </div>
          </div>

          {/* Insufficient credits warning */}
          {!hasSufficientCredits && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950">
              <div className="mb-2 flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-600" />
                <span className="font-medium text-amber-800 text-sm dark:text-amber-200">
                  Insufficient credits
                </span>
              </div>
              <p className="mb-3 text-amber-700 text-xs dark:text-amber-300">
                You need {BASE_FEE_CREDITS - creditBalance} more credits.
                Purchase a pack below:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {CREDIT_PACKS.map((pack) => (
                  <button
                    className="rounded-md border border-amber-300 bg-white px-2 py-1.5 text-xs transition-colors hover:bg-amber-50 dark:border-amber-700 dark:bg-amber-900 dark:hover:bg-amber-800"
                    key={pack.id}
                    onClick={() => onBuyCredits(pack.id)}
                    type="button"
                  >
                    <div className="font-medium">{pack.label}</div>
                    <div className="text-amber-600">{pack.price}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)} variant="outline">
            Cancel
          </Button>
          <Button
            className="gap-1.5"
            disabled={!hasSufficientCredits || activating}
            onClick={onActivate}
          >
            {activating ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Activating...
              </>
            ) : (
              <>
                <Zap className="size-3.5" />
                Activate ({BASE_FEE_CREDITS} credits)
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
