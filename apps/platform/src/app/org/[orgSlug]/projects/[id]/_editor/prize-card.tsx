import { Switch } from "@brandtivate/ui/components/switch";
import { Gift, Package, RotateCcw, Trash2 } from "lucide-react";
import Image from "next/image";

import type { PersistStatus } from "@brandtivate/schema-renderer/types";

import { PersistIndicator } from "./persist-indicator";
import { PrizeForm } from "./prize-form";
import type { SerializedPrize } from "./types";

export function PrizeCard({
	editing,
	onDelete,
	onEdit,
	onUpdate,
	prize,
	status,
}: {
	editing: boolean;
	onDelete: () => void;
	onEdit: () => void;
	onUpdate: (updates: Partial<SerializedPrize>) => void;
	prize: SerializedPrize;
	status: PersistStatus;
}) {
	const stockDisplay =
		prize.stock === undefined
			? "Unlimited"
			: `${String(prize.stockUsed)}/${String(prize.stock)}`;

	const couponDisplay =
		prize.type === "virtual"
			? `${String(prize.couponCodes.length)} codes`
			: null;

	if (editing) {
		return (
			<PrizeForm
				initialValues={prize}
				onCancel={onEdit}
				onSave={(data) => {
					onUpdate(data);
					onEdit();
				}}
			/>
		);
	}

	return (
		<div
			className={`flex items-center gap-4 rounded-lg border p-4 transition-colors ${
				prize.active
					? "border-border bg-card"
					: "border-border/50 bg-muted/30"
			}`}
		>
			{prize.image ? (
				<Image
					alt={prize.name}
					className="size-10 shrink-0 rounded-md object-cover"
					height={40}
					src={prize.image}
					width={40}
				/>
			) : (
				<div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
					{prize.type === "virtual" ? (
						<Gift className="size-4 text-muted-foreground" />
					) : (
						<Package className="size-4 text-muted-foreground" />
					)}
				</div>
			)}

			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-2">
					<p
						className={`font-medium text-sm ${
							prize.active ? "" : "text-muted-foreground"
						}`}
					>
						{prize.name}
					</p>
					{!prize.active && (
						<span className="rounded bg-muted px-1.5 py-0.5 text-muted-foreground text-xs">
							Inactive
						</span>
					)}
				</div>
				<div className="flex items-center gap-3 text-muted-foreground text-xs">
					<span className="capitalize">{prize.type}</span>
					<span>Stock: {stockDisplay}</span>
					{couponDisplay && <span>{couponDisplay}</span>}
				</div>
			</div>

			<div className="flex items-center gap-1.5">
				<PersistIndicator status={status} />
				<Switch
					checked={prize.active}
					onCheckedChange={(v) => onUpdate({ active: v })}
				/>
				<button
					className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
					onClick={onEdit}
					title="Edit"
					type="button"
				>
					<RotateCcw className="size-3.5" />
				</button>
				<button
					className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
					onClick={onDelete}
					title="Delete"
					type="button"
				>
					<Trash2 className="size-3.5" />
				</button>
			</div>
		</div>
	);
}
