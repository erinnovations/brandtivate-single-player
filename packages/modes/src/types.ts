import type { GameProps } from "@brandtivate/game-registry/types";
import type { Mode } from "@brandtivate/shared-types/types";

/**
 * The view type that a mode route resolves to.
 * - game: Main interactive game view (kiosk, on-demand)
 * - screen: Display-only game view for big screens (single-control, BYOD)
 * - control: Remote control view for players (single-control, BYOD)
 * - join: Queue join flow for BYOD players
 */
type ModeView = "control" | "game" | "join" | "screen";

/**
 * Route path segments used by the modes system.
 */
type ModeRoutePath = "" | "/control" | "/join" | "/screen";

/**
 * Maps a route path to the view it resolves to for a given mode.
 */
interface ModeRouteMapping {
  path: ModeRoutePath;
  view: ModeView;
}

/**
 * Configuration for a specific play mode.
 */
export interface ModeConfig {
  /** Human-readable description */
  description: string;
  /** Whether the game view is interactive in this mode */
  gameInteractive: boolean;
  /** Unique mode identifier */
  mode: Mode;
  /** Display name */
  name: string;
  /** Route mappings this mode supports */
  routes: ModeRouteMapping[];
  /** Whether this mode uses a queue */
  usesQueue: boolean;
}

/**
 * A player in the BYOD queue.
 */
export interface QueueEntry {
  /** When the player joined the queue */
  joinedAt: number;
  /** Lead data captured during join */
  leadData?: Record<string, string>;
  /** Unique ID for this queue entry */
  playerId: string;
  /** Display name of the player */
  playerName: string;
}

/**
 * State of the BYOD queue for a session.
 */
export interface QueueState {
  /** ID of the player currently playing */
  currentPlayerId: string | null;
  /** When the current player's turn started (for timeout) */
  currentTurnStartedAt: number | null;
  /** Ordered list of players waiting */
  entries: QueueEntry[];
  /** Session ID this queue belongs to */
  sessionId: string;
}

/**
 * Session info tracked per mode.
 */
export interface ModeSession {
  /** Number of connected clients */
  clientCount: number;
  /** When the session was created */
  createdAt: number;
  /** The mode this session is running in */
  mode: Mode;
  /** Project ID this session belongs to */
  projectId: string;
  /** Queue state (BYOD only) */
  queue: QueueState | null;
  /** Unique session identifier */
  sessionId: string;
}

/**
 * Common game data props shared across mode components.
 * Groups the GameProps fields that every mode drills through to the game/control component.
 */
export interface GameData {
  audio: GameProps["audio"];
  branding: GameProps["branding"];
  content: GameProps["content"];
  onAction: GameProps["onAction"];
  sessionState: GameProps["sessionState"];
  settings: GameProps["settings"];
  theme: GameProps["theme"];
}

/**
 * Props for the BYOD join view.
 */
export interface JoinViewProps {
  /** Whether lead capture is enabled */
  leadCaptureEnabled: boolean;
  /** Lead capture fields configuration */
  leadFields?: Array<{
    enabled: boolean;
    key: string;
    required: boolean;
  }>;
  /** Callback when player submits join form */
  onJoin: (playerName: string, leadData?: Record<string, string>) => void;
}

/**
 * View resolution result.
 */
export interface ResolvedView {
  /** Whether the game component should be interactive */
  interactive: boolean;
  /** The resolved view type */
  view: ModeView;
}
