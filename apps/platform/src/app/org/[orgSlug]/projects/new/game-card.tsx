import { Badge } from "@brandtivate/ui/components/badge";

import { ENGINE_LABELS, MODE_LABELS } from "../../../../../lib/constants/labels";
import type { SerializedGame } from "./game-picker-client";

const GAME_GRADIENTS: Record<string, string> = {
	"prize-wheel": "from-violet-500/30 via-fuchsia-500/20 to-pink-500/30",
};

const DEFAULT_GRADIENT = "from-sky-500/20 via-blue-500/20 to-indigo-500/30";

function GameThumbnail({ game }: { game: SerializedGame }) {
	if (game.thumbnail) {
		return (
			// biome-ignore lint/performance/noImgElement: external CDN URLs
			// biome-ignore lint/correctness/useImageSize: sized by parent
			<img
				alt={`${game.name} thumbnail`}
				className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
				src={game.thumbnail}
			/>
		);
	}

	const gradient = GAME_GRADIENTS[game.id] ?? DEFAULT_GRADIENT;

	return (
		<div
			className={`flex size-full items-center justify-center bg-gradient-to-br ${gradient}`}
		>
			<svg
				className="size-20 text-foreground/15"
				fill="none"
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="1"
				viewBox="0 0 48 48"
			>
				<title>{game.name}</title>
				<circle cx="24" cy="24" r="18" />
				<circle cx="24" cy="24" r="3" />
				<line x1="24" x2="24" y1="6" y2="21" />
				<line x1="24" x2="24" y1="27" y2="42" />
				<line x1="6" x2="21" y1="24" y2="24" />
				<line x1="27" x2="42" y1="24" y2="24" />
			</svg>
		</div>
	);
}

export function GameCard({
	game,
	onSelect,
}: {
	game: SerializedGame;
	onSelect: (game: SerializedGame) => void;
}) {
	return (
		<button
			className="group flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
			onClick={() => onSelect(game)}
			type="button"
		>
			{/* Thumbnail */}
			<div className="relative aspect-[16/10] overflow-hidden border-border/40 border-b bg-muted/30">
				<GameThumbnail game={game} />
				{/* Engine badge */}
				<div className="absolute top-2.5 right-2.5">
					<Badge
						className="border-white/20 bg-black/40 text-[10px] text-white backdrop-blur-sm"
						variant="outline"
					>
						{ENGINE_LABELS[game.engine] ?? game.engine}
					</Badge>
				</div>
			</div>

			{/* Card body */}
			<div className="flex flex-1 flex-col gap-3 p-4">
				<div>
					<h3 className="font-semibold text-base text-foreground leading-tight transition-colors group-hover:text-primary">
						{game.name}
					</h3>
					<p className="mt-1.5 line-clamp-2 text-muted-foreground text-sm leading-relaxed">
						{game.description}
					</p>
				</div>

				{/* Supported modes */}
				<div className="mt-auto flex flex-wrap gap-1.5 pt-1">
					{game.supportedModes.map((mode) => (
						<span
							className="inline-flex items-center rounded-md bg-muted/60 px-2 py-0.5 font-medium text-[11px] text-muted-foreground"
							key={mode}
						>
							{MODE_LABELS[mode] ?? mode}
						</span>
					))}
				</div>

				{/* Version */}
				<div className="text-[11px] text-muted-foreground/60">
					v{game.version}
				</div>
			</div>
		</button>
	);
}
