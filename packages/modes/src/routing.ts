import type { Mode } from "@brandtivate/shared-types/types";
import type { ModeConfig, ResolvedView } from "./types";

/**
 * Mode configurations defining behavior and routes for each play mode.
 */
export const MODE_CONFIGS: Record<Mode, ModeConfig> = {
  byod: {
    description:
      "Players scan a QR code on the big screen, join a queue, " +
      "and play from their own device when their turn arrives.",
    gameInteractive: false,
    mode: "byod",
    name: "Bring Your Own Device",
    routes: [
      { path: "/screen", view: "screen" },
      { path: "/join", view: "join" },
      { path: "/control", view: "control" },
    ],
    usesQueue: true,
  },
  kiosk: {
    description:
      "Single device runs the game with direct interaction. " +
      "Ideal for standalone kiosks and tablets at events.",
    gameInteractive: true,
    mode: "kiosk",
    name: "Kiosk",
    routes: [{ path: "", view: "game" }],
    usesQueue: false,
  },
  "on-demand": {
    description:
      "Each player accesses the game on their own device " +
      "with their own independent session.",
    gameInteractive: true,
    mode: "on-demand",
    name: "On-Demand",
    routes: [{ path: "", view: "game" }],
    usesQueue: false,
  },
  "single-control": {
    description:
      "Game displays on a big screen while one player controls " +
      "it from a separate device (phone or tablet).",
    gameInteractive: false,
    mode: "single-control",
    name: "Single Control",
    routes: [
      { path: "/screen", view: "screen" },
      { path: "/control", view: "control" },
    ],
    usesQueue: false,
  },
};

/**
 * Resolve a route path to a view for a given mode.
 * Returns null if the path is not valid for the mode.
 */
export function resolveView(mode: Mode, path: string): ResolvedView | null {
  const config = MODE_CONFIGS[mode];
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const routePath = normalizedPath === "/" ? "" : normalizedPath;

  const route = config.routes.find((r) => r.path === routePath);
  if (!route) {
    return null;
  }

  return {
    interactive: route.view === "game" || route.view === "control",
    view: route.view,
  };
}

/**
 * Get all valid route paths for a mode.
 */
export function getModePaths(mode: Mode): string[] {
  const config = MODE_CONFIGS[mode];
  return config.routes.map((r) => r.path || "/");
}

/**
 * Check if a mode supports a given view.
 */
export function modeSupportsView(mode: Mode, view: string): boolean {
  const config = MODE_CONFIGS[mode];
  return config.routes.some((r) => r.view === view);
}
