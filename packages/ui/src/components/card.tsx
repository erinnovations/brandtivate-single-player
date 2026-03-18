import { cn } from "@brandtivate/ui/lib/utils";
import type * as React from "react";

/** Factory for simple div wrappers that only add a data-slot and base className. */
function styledDiv(slot: string, baseClassName: string, displayName: string) {
  function Component({ className, ...props }: React.ComponentProps<"div">) {
    return (
      <div
        className={cn(baseClassName, className)}
        data-slot={slot}
        {...props}
      />
    );
  }
  Component.displayName = displayName;
  return Component;
}

const Card = styledDiv(
  "card",
  "flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-sm",
  "Card"
);

const CardHeader = styledDiv(
  "card-header",
  "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
  "CardHeader"
);

const CardTitle = styledDiv(
  "card-title",
  "font-semibold leading-none",
  "CardTitle"
);

const CardDescription = styledDiv(
  "card-description",
  "text-muted-foreground text-sm",
  "CardDescription"
);

const CardAction = styledDiv(
  "card-action",
  "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
  "CardAction"
);

const CardContent = styledDiv("card-content", "px-6", "CardContent");

const CardFooter = styledDiv(
  "card-footer",
  "flex items-center px-6 [.border-t]:pt-6",
  "CardFooter"
);

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
};
