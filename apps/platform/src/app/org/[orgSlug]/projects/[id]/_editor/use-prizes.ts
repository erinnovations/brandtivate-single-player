import { useCallback, useEffect, useState } from "react";

import type { PersistStatus } from "@brandtivate/schema-renderer/types";

import { useFetch } from "../../../../../../hooks/use-fetch";
import type { SerializedPrize } from "./types";

export function usePrizes(
	projectId: string,
	onPrizesChange?: (prizes: SerializedPrize[]) => void
) {
	const endpoint = `/api/projects/${projectId}/prizes`;
	const { data: initialPrizes, loading } = useFetch<SerializedPrize[]>(endpoint);
	const [prizes, setPrizes] = useState<SerializedPrize[]>([]);
	const [statuses, setStatuses] = useState<Record<string, PersistStatus>>({});

	useEffect(() => {
		if (initialPrizes) {
			setPrizes(initialPrizes);
			onPrizesChange?.(initialPrizes);
		}
	}, [initialPrizes, onPrizesChange]);

	const handleCreate = useCallback(
		(
			data: Omit<SerializedPrize, "_id" | "stockUsed">,
			onSuccess?: () => void
		) => {
			setStatuses((prev) => ({ ...prev, create: "saving" }));
			fetch(endpoint, {
				body: JSON.stringify(data),
				headers: { "Content-Type": "application/json" },
				method: "POST",
			})
				.then((res) => {
					if (res.ok) {
						return res.json();
					}
					throw new Error("Failed");
				})
				.then((prize: SerializedPrize) => {
					setPrizes((prev) => {
						const updated = [...prev, prize];
						onPrizesChange?.(updated);
						return updated;
					});
					setStatuses((prev) => ({ ...prev, create: "idle" }));
					onSuccess?.();
					return prize;
				})
				.catch(() => {
					setStatuses((prev) => ({ ...prev, create: "error" }));
				});
		},
		[endpoint, onPrizesChange]
	);

	const handleUpdate = useCallback(
		(prizeId: string, updates: Partial<SerializedPrize>) => {
			setStatuses((prev) => ({ ...prev, [prizeId]: "saving" }));
			fetch(`${endpoint}/${prizeId}`, {
				body: JSON.stringify(updates),
				headers: { "Content-Type": "application/json" },
				method: "PATCH",
			})
				.then((res) => {
					if (res.ok) {
						return res.json();
					}
					throw new Error("Failed");
				})
				.then((updated: SerializedPrize) => {
					setPrizes((prev) => {
						const newPrizes = prev.map((p) =>
							p._id === prizeId ? updated : p
						);
						onPrizesChange?.(newPrizes);
						return newPrizes;
					});
					setStatuses((prev) => ({ ...prev, [prizeId]: "saved" }));
					setTimeout(() => {
						setStatuses((prev) =>
							prev[prizeId] === "saved"
								? { ...prev, [prizeId]: "idle" }
								: prev
						);
					}, 2000);
					return updated;
				})
				.catch(() => {
					setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
				});
		},
		[endpoint, onPrizesChange]
	);

	const handleDelete = useCallback(
		(prizeId: string, onSuccess?: () => void) => {
			setStatuses((prev) => ({ ...prev, [prizeId]: "saving" }));
			fetch(`${endpoint}/${prizeId}`, { method: "DELETE" })
				.then((res) => {
					if (res.ok) {
						setPrizes((prev) => {
							const updated = prev.filter((p) => p._id !== prizeId);
							onPrizesChange?.(updated);
							return updated;
						});
						setStatuses((prev) => {
							const { [prizeId]: _, ...rest } = prev;
							return rest;
						});
						onSuccess?.();
					} else {
						setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
					}
				})
				.catch(() => {
					setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
				});
		},
		[endpoint, onPrizesChange]
	);

	return {
		handleCreate,
		handleDelete,
		handleUpdate,
		loading,
		prizes,
		statuses,
	};
}
