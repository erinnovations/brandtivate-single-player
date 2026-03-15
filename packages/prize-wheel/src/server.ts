import type {
  GameServerLogic,
  SideEffect,
} from "@brandtivate/game-registry/types";
import type { PrizeWheelSessionState } from "./session-state";
import type { PrizeWheelContent, PrizeWheelSettings } from "./types";

/**
 * Stock info per prizeId: how many units remain available.
 * Injected by the platform into the spin action payload.
 */
interface StockInfo {
  [prizeId: string]: number;
}

/**
 * Available coupon codes per prizeId for virtual prizes.
 * Injected by the platform into the spin action payload.
 */
interface AvailableCoupons {
  [prizeId: string]: string[];
}

/**
 * Lead data for the current player.
 * Injected by the platform into the spin action payload.
 */
interface LeadData {
  company?: string;
  email?: string;
  name?: string;
  phone?: string;
}

/**
 * Expected payload for the "spin" action.
 */
interface SpinPayload {
  availableCoupons?: AvailableCoupons;
  leadData?: LeadData;
  stockInfo?: StockInfo;
}

/**
 * Check if a segment's prize is in stock.
 */
function isSegmentInStock(
  prizeId: string | undefined,
  stockInfo: StockInfo | undefined
): boolean {
  if (!(prizeId && stockInfo)) {
    return true;
  }
  const available = stockInfo[prizeId];
  return available === undefined || available > 0;
}

/**
 * Select a winning segment index using weighted probability.
 * Skips segments whose prize is out of stock.
 */
function selectWinningSegment(
  segments: PrizeWheelContent["segments"],
  stockInfo?: StockInfo
): number {
  // Build list of eligible segments (skip out-of-stock prizes)
  const eligible: Array<{ index: number; probability: number }> = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (!seg) {
      continue;
    }

    if (!isSegmentInStock(seg.prizeId, stockInfo)) {
      continue;
    }

    eligible.push({ index: i, probability: seg.probability });
  }

  // If no eligible segments, fall back to first segment
  if (eligible.length === 0) {
    return 0;
  }

  const totalWeight = eligible.reduce(
    (sum, entry) => sum + entry.probability,
    0
  );
  if (totalWeight <= 0) {
    return eligible[0]?.index ?? 0;
  }

  let random = Math.random() * totalWeight;
  for (const entry of eligible) {
    random -= entry.probability;
    if (random <= 0) {
      return entry.index;
    }
  }

  return eligible.at(-1)?.index ?? 0;
}

/**
 * Build side effects for a winning segment with a prize.
 */
function buildPrizeSideEffects(
  winningSeg: PrizeWheelContent["segments"][number],
  payload: SpinPayload
): SideEffect[] {
  const effects: SideEffect[] = [];
  const prizeId = winningSeg.prizeId;
  if (!prizeId) {
    return effects;
  }

  effects.push({
    data: { amount: 1, prizeId },
    type: "deduct-stock",
  });

  const couponCode = payload.availableCoupons?.[prizeId]?.[0];
  if (couponCode) {
    effects.push({
      data: { code: couponCode, couponId: prizeId },
      type: "consume-coupon",
    });
  }

  if (payload.leadData?.email) {
    const playerName = payload.leadData.name ?? "Player";
    const couponLine = couponCode ? `\n\nYour coupon code: ${couponCode}` : "";

    effects.push({
      data: {
        body: `Congratulations ${playerName}!\n\nYou won: ${winningSeg.label}${couponLine}\n\nThank you for playing!`,
        subject: `You won: ${winningSeg.label}!`,
        to: payload.leadData.email,
      },
      type: "send-email",
    });
  }

  return effects;
}

export const prizeWheelServerLogic: GameServerLogic<
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelSessionState
> = {
  createInitialState(
    _content: PrizeWheelContent,
    _settings: PrizeWheelSettings
  ): PrizeWheelSessionState {
    return {
      result: null,
      spinning: false,
      targetWedgeIndex: null,
    };
  },

  handleAction(action, currentState, content, _settings) {
    if (action.type === "spin" && !currentState.spinning) {
      const payload = (action.payload ?? {}) as SpinPayload;
      const winIndex = selectWinningSegment(
        content.segments,
        payload.stockInfo
      );
      const winningSeg = content.segments[winIndex];
      const sideEffects = winningSeg
        ? buildPrizeSideEffects(winningSeg, payload)
        : [];

      return {
        sideEffects: sideEffects.length > 0 ? sideEffects : undefined,
        state: {
          result: null,
          spinning: true,
          targetWedgeIndex: winIndex,
        },
      };
    }

    if (action.type === "spin-complete" && currentState.spinning) {
      const segIndex = currentState.targetWedgeIndex ?? 0;
      const seg = content.segments[segIndex];

      return {
        state: {
          result: seg
            ? {
                label: seg.label,
                prizeId: seg.prizeId,
                segmentIndex: segIndex,
              }
            : { label: "Unknown", segmentIndex: segIndex },
          spinning: false,
          targetWedgeIndex: null,
        },
      };
    }

    if (action.type === "reset") {
      return {
        state: {
          result: null,
          spinning: false,
          targetWedgeIndex: null,
        },
      };
    }

    return { state: currentState };
  },
};
