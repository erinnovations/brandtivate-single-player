"use client";

import type {
	Engine,
	GalleryItem,
	Mode,
} from "@brandtivate/shared-types/types";
import { Button } from "@brandtivate/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@brandtivate/ui/components/dialog";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@brandtivate/ui/components/select";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import {
	MODE_DESCRIPTIONS,
	MODE_LABELS,
} from "../../../../../lib/constants/labels";
import { GalleryCarousel } from "./gallery-carousel";
import { GameCard } from "./game-card";

export interface SerializedGame {
	description: string;
	engine: Engine;
	gallery: GalleryItem[];
	id: string;
	name: string;
	supportedModes: Mode[];
	thumbnail: string;
	version: string;
}

interface GamePickerClientProps {
	games: SerializedGame[];
	orgId: string;
	orgSlug: string;
}

function CreateProjectDialog({
	game,
	onClose,
	onCreated,
	orgId,
}: {
	game: SerializedGame;
	onClose: () => void;
	onCreated: (projectId: string) => void;
	orgId: string;
}) {
	const [name, setName] = useState(`My ${game.name}`);
	const [mode, setMode] = useState<string>(game.supportedModes[0] ?? "kiosk");
	const [creating, setCreating] = useState(false);
	const [error, setError] = useState("");
	const [galleryOpen, setGalleryOpen] = useState(false);

	const handleCreate = useCallback(async () => {
		if (!name.trim()) {
			setError("Project name is required");
			return;
		}
		setCreating(true);
		setError("");

		try {
			const res = await fetch(`/api/orgs/${orgId}/projects`, {
				body: JSON.stringify({
					gameId: game.id,
					mode,
					name: name.trim(),
				}),
				headers: { "Content-Type": "application/json" },
				method: "POST",
			});

			if (!res.ok) {
				const data = await res.json();
				setError(data.error ?? "Failed to create project");
				setCreating(false);
				return;
			}

			const data = await res.json();
			onCreated(data._id);
		} catch {
			setError("Something went wrong. Please try again.");
			setCreating(false);
		}
	}, [name, mode, orgId, game.id, onCreated]);

	return (
		<Dialog
			onOpenChange={(open) => {
				if (!open) {
					onClose();
				}
			}}
			open
		>
			<DialogContent className="sm:max-w-xl">
				<DialogHeader>
					<DialogTitle>Create {game.name} Project</DialogTitle>
					<DialogDescription>
						Set up your game project. You can customize everything after
						creation.
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-5 py-2">
					{/* Gallery toggle */}
					{game.gallery.length > 0 &&
						(galleryOpen ? (
							<div className="space-y-2">
								<GalleryCarousel gallery={game.gallery} />
								<button
									className="text-muted-foreground text-xs hover:text-foreground"
									onClick={() => setGalleryOpen(false)}
									type="button"
								>
									Hide gallery
								</button>
							</div>
						) : (
							<button
								className="flex items-center gap-1.5 text-primary text-sm hover:underline"
								onClick={() => setGalleryOpen(true)}
								type="button"
							>
								<svg
									className="size-4"
									fill="none"
									stroke="currentColor"
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth="2"
									viewBox="0 0 24 24"
								>
									<title>Gallery</title>
									<rect
										height="18"
										rx="2"
										ry="2"
										width="18"
										x="3"
										y="3"
									/>
									<circle cx="9" cy="9" r="2" />
									<path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
								</svg>
								View gallery ({String(game.gallery.length)} items)
							</button>
						))}

					{/* Project name */}
					<div className="grid gap-2">
						<Label htmlFor="project-name">Project name</Label>
						<Input
							id="project-name"
							onChange={(e) => {
								setName(e.target.value);
								if (error) setError("");
							}}
							placeholder="e.g. ACME Trade Show 2026"
							value={name}
						/>
					</div>

					{/* Mode selector */}
					<div className="grid gap-2">
						<Label htmlFor="project-mode">Play mode</Label>
						<Select onValueChange={setMode} value={mode}>
							<SelectTrigger className="w-full" id="project-mode">
								<SelectValue placeholder="Select a mode" />
							</SelectTrigger>
							<SelectContent>
								{game.supportedModes.map((m) => (
									<SelectItem key={m} value={m}>
										{MODE_LABELS[m] ?? m}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{MODE_DESCRIPTIONS[mode] && (
							<p className="text-muted-foreground text-xs">
								{MODE_DESCRIPTIONS[mode]}
							</p>
						)}
					</div>

					{/* Error */}
					{error && <p className="text-destructive text-sm">{error}</p>}
				</div>

				<DialogFooter>
					<Button
						disabled={creating}
						onClick={onClose}
						type="button"
						variant="outline"
					>
						Cancel
					</Button>
					<Button
						disabled={creating || !name.trim()}
						onClick={handleCreate}
						type="button"
					>
						{creating ? "Creating..." : "Create Project"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function EmptyState() {
	return (
		<div className="flex flex-col items-center justify-center rounded-2xl border-2 border-border/50 border-dashed bg-muted/20 px-8 py-20">
			<div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
				<svg
					className="size-8"
					fill="none"
					stroke="currentColor"
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="1.5"
					viewBox="0 0 24 24"
				>
					<title>No games available</title>
					<rect height="18" rx="2" width="18" x="3" y="3" />
					<path d="M3 9h18" />
					<path d="M9 21V9" />
				</svg>
			</div>
			<h3 className="mt-5 font-semibold text-foreground text-lg">
				No games available
			</h3>
			<p className="mt-1.5 max-w-sm text-center text-muted-foreground text-sm">
				There are no games registered in the platform yet. Games will appear
				here once they are installed and configured.
			</p>
		</div>
	);
}

export function GamePickerClient({
	games,
	orgId,
	orgSlug,
}: GamePickerClientProps) {
	const router = useRouter();
	const [selectedGame, setSelectedGame] = useState<SerializedGame | null>(null);

	const handleCreated = useCallback(
		(projectId: string) => {
			router.push(`/org/${orgSlug}/projects/${projectId}`);
		},
		[router, orgSlug]
	);

	return (
		<div>
			{/* Header */}
			<div className="flex items-center gap-4">
				<Button asChild size="icon-sm" variant="ghost">
					<Link href={`/org/${orgSlug}/projects`}>
						<svg
							className="size-4"
							fill="none"
							stroke="currentColor"
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth="2"
							viewBox="0 0 24 24"
						>
							<title>Back</title>
							<polyline points="15 18 9 12 15 6" />
						</svg>
					</Link>
				</Button>
				<div>
					<h1 className="font-semibold text-2xl tracking-tight">
						Choose a Game
					</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Select a game to create a new project. You can customize everything
						after.
					</p>
				</div>
			</div>

			{/* Game grid */}
			{games.length === 0 ? (
				<div className="mt-8">
					<EmptyState />
				</div>
			) : (
				<div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{games.map((game) => (
						<GameCard game={game} key={game.id} onSelect={setSelectedGame} />
					))}
				</div>
			)}

			{/* Create dialog */}
			{selectedGame && (
				<CreateProjectDialog
					game={selectedGame}
					onClose={() => setSelectedGame(null)}
					onCreated={handleCreated}
					orgId={orgId}
				/>
			)}
		</div>
	);
}
