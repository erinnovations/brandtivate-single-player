import { Check, Loader2, X } from "lucide-react";

import type { PersistStatus } from "@brandtivate/schema-renderer/types";

export function PersistIndicator({ status }: { status: PersistStatus }) {
  if (status === "saving") {
    return <Loader2 className="size-3.5 animate-spin text-muted-foreground" />;
  }
  if (status === "saved") {
    return <Check className="size-3.5 text-green-600" />;
  }
  if (status === "error") {
    return <X className="size-3.5 text-destructive" />;
  }
  return null;
}
