import type { SerializedPrize } from "./types";

export function PrizeSummary({ prizes }: { prizes: SerializedPrize[] }) {
	const total = prizes.length;
	let activeCount = 0;
	let physical = 0;
	let totalCoupons = 0;
	const activePrizes: SerializedPrize[] = [];
	for (const p of prizes) {
		if (p.active) {
			activeCount++;
			activePrizes.push(p);
		}
		if (p.type === "physical") physical++;
		totalCoupons += p.couponCodes.length;
	}
	const virtual = total - physical;

	if (total === 0) {
		return (
			<div className="flex flex-col items-center gap-2 py-8 text-center">
				<p className="text-muted-foreground text-sm">No prizes configured</p>
				<p className="text-muted-foreground/70 text-xs">
					Add prizes to reference them in game content
				</p>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-center justify-between rounded-md border border-border p-3">
				<span className="text-muted-foreground text-sm">Total prizes</span>
				<span className="font-medium text-sm">{String(total)}</span>
			</div>
			<div className="flex items-center justify-between rounded-md border border-border p-3">
				<span className="text-muted-foreground text-sm">Active</span>
				<span className="font-medium text-sm">
					{String(activeCount)} / {String(total)}
				</span>
			</div>
			<div className="flex items-center justify-between rounded-md border border-border p-3">
				<span className="text-muted-foreground text-sm">Physical</span>
				<span className="font-medium text-sm">{String(physical)}</span>
			</div>
			<div className="flex items-center justify-between rounded-md border border-border p-3">
				<span className="text-muted-foreground text-sm">Virtual</span>
				<span className="font-medium text-sm">{String(virtual)}</span>
			</div>
			{totalCoupons > 0 && (
				<div className="flex items-center justify-between rounded-md border border-border p-3">
					<span className="text-muted-foreground text-sm">
						Total coupon codes
					</span>
					<span className="font-medium text-sm">
						{String(totalCoupons)}
					</span>
				</div>
			)}
			<div className="mt-2">
				<h4 className="mb-2 font-medium text-muted-foreground text-xs">
					Prize IDs for game content
				</h4>
				<div className="flex flex-col gap-1">
					{activePrizes.map((p) => (
						<div
							className="flex items-center gap-2 rounded bg-muted px-2 py-1"
							key={p._id}
						>
							<span className="truncate text-xs">{p.name}</span>
							<code className="ml-auto shrink-0 font-mono text-muted-foreground text-xs">
								{p._id}
							</code>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
