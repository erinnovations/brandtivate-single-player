export const STATUS_STYLES: Record<
	string,
	{ className: string; dot: string; label: string }
> = {
	active: {
		className:
			"bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
		dot: "bg-emerald-500",
		label: "Active",
	},
	archived: {
		className:
			"bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20",
		dot: "bg-zinc-400",
		label: "Archived",
	},
	draft: {
		className:
			"bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
		dot: "bg-amber-500",
		label: "Draft",
	},
};

export const STATUS_COLORS: Record<string, string> = {
	active: "bg-green-500",
	archived: "bg-gray-400",
	draft: "bg-yellow-500",
};
