import { Gift, Loader2, Plus } from "lucide-react";
import { useState } from "react";

import { PrizeCard } from "./prize-card";
import { PrizeForm } from "./prize-form";
import { PrizeSummary } from "./prize-summary";
import type { SerializedPrize } from "./types";
import { usePrizes } from "./use-prizes";

export function PrizeLibraryTab({
	onPrizesChange,
	projectId,
}: {
	onPrizesChange?: (prizes: SerializedPrize[]) => void;
	projectId: string;
}) {
	const { handleCreate, handleDelete, handleUpdate, loading, prizes, statuses } =
		usePrizes(projectId, onPrizesChange);
	const [editing, setEditing] = useState<string | null>(null);
	const [showAddForm, setShowAddForm] = useState(false);

	if (loading) {
		return (
			<div className="flex items-center justify-center py-12">
				<Loader2 className="size-5 animate-spin text-muted-foreground" />
			</div>
		);
	}

	return (
		<div className="grid gap-6 lg:grid-cols-[1fr_360px]">
			<div>
				<div className="mb-1 flex items-center justify-between">
					<h2 className="font-medium text-lg">Prize Library</h2>
					<button
						className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
						onClick={() => {
							setShowAddForm(true);
							setEditing(null);
						}}
						type="button"
					>
						<Plus className="size-3.5" />
						Add Prize
					</button>
				</div>
				<p className="mb-6 text-muted-foreground text-sm">
					Manage prizes that can be referenced by game content like wheel
					segments.
				</p>

				{showAddForm && (
					<PrizeForm
						onCancel={() => setShowAddForm(false)}
						onSave={(data) =>
							handleCreate(data, () => setShowAddForm(false))
						}
						saving={statuses.create === "saving"}
					/>
				)}

				{prizes.length === 0 && !showAddForm && (
					<div className="rounded-lg border border-border border-dashed p-8 text-center">
						<Gift className="mx-auto mb-2 size-8 text-muted-foreground/50" />
						<p className="text-muted-foreground text-sm">
							No prizes yet. Add a prize to get started.
						</p>
					</div>
				)}

				<div className="flex flex-col gap-3">
					{prizes.map((prize) => (
						<PrizeCard
							editing={editing === prize._id}
							key={prize._id}
							onDelete={() =>
							handleDelete(prize._id, () => {
								if (editing === prize._id) setEditing(null);
							})
						}
							onEdit={() =>
								setEditing(editing === prize._id ? null : prize._id)
							}
							onUpdate={(updates) => handleUpdate(prize._id, updates)}
							prize={prize}
							status={statuses[prize._id] ?? "idle"}
						/>
					))}
				</div>
			</div>

			{/* Summary panel */}
			<div className="rounded-lg border border-border bg-muted/30 p-4">
				<h3 className="mb-3 font-medium text-muted-foreground text-sm">
					Summary
				</h3>
				<PrizeSummary prizes={prizes} />
			</div>
		</div>
	);
}
