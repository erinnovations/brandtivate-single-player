import type { GalleryItem } from "@brandtivate/shared-types/types";
import { useState } from "react";

const NAV_BUTTON_CLASS =
	"absolute top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-opacity hover:bg-black/70 disabled:opacity-30";

export function GalleryCarousel({ gallery }: { gallery: GalleryItem[] }) {
	const [current, setCurrent] = useState(0);

	if (gallery.length === 0) {
		return null;
	}

	const item = gallery[current];
	if (!item) {
		return null;
	}

	const hasPrev = current > 0;
	const hasNext = current < gallery.length - 1;

	return (
		<div className="relative overflow-hidden rounded-lg bg-muted/30">
			{/* Media */}
			<div className="relative aspect-video">
				{item.type === "video" ? (
					<video
						className="size-full object-cover"
						controls
						key={item.url}
						src={item.url}
					>
						<track kind="captions" label="Captions" />
					</video>
				) : (
					// biome-ignore lint/performance/noImgElement: external CDN URLs
					// biome-ignore lint/correctness/useImageSize: sized by parent
					<img
						alt={item.alt ?? "Game screenshot"}
						className="size-full object-cover"
						key={item.url}
						src={item.url}
					/>
				)}
			</div>

			{/* Navigation arrows */}
			{gallery.length > 1 && (
				<>
					<button
						className={`${NAV_BUTTON_CLASS} left-2`}
						disabled={!hasPrev}
						onClick={() => setCurrent((c) => c - 1)}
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
							<title>Previous</title>
							<polyline points="15 18 9 12 15 6" />
						</svg>
					</button>
					<button
						className={`${NAV_BUTTON_CLASS} right-2`}
						disabled={!hasNext}
						onClick={() => setCurrent((c) => c + 1)}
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
							<title>Next</title>
							<polyline points="9 18 15 12 9 6" />
						</svg>
					</button>
				</>
			)}

			{/* Dot indicators */}
			{gallery.length > 1 && (
				<div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
					{gallery.map((g, i) => (
						<button
							className={`size-1.5 rounded-full transition-all ${
								i === current
									? "scale-125 bg-white"
									: "bg-white/50 hover:bg-white/70"
							}`}
							key={g.url}
							onClick={() => setCurrent(i)}
							type="button"
						>
							<span className="sr-only">Slide {String(i + 1)}</span>
						</button>
					))}
				</div>
			)}
		</div>
	);
}
