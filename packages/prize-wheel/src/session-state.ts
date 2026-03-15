/**
 * Server-authoritative session state for the Prize Wheel game.
 * Shared between client and server.
 */
export interface PrizeWheelSessionState {
  /** Player name (populated by mode infrastructure for BYOD/single-control) */
  playerName?: string;
  /** Result info after spin completes */
  result: {
    couponCode?: string;
    label: string;
    prizeId?: string;
    segmentIndex: number;
  } | null;
  /** Whether the wheel is currently spinning */
  spinning: boolean;
  /** Index of the target wedge (set when spin starts) */
  targetWedgeIndex: number | null;
  /** Turn info for BYOD queue (populated by mode infrastructure) */
  turnInfo?: {
    position: number;
    total: number;
  };
}
