import type { GameProps } from "@brandtivate/game-registry/types";
import type { Mode } from "@brandtivate/shared-types/types";
import type { StatePayload } from "@brandtivate/transport/adapter";
import { sseTransportFactory } from "@brandtivate/transport/sse";
import { type ComponentType, useCallback, useEffect, useRef, useState } from "react";
import type { ControlProjectData } from "./control-client";

export type ControlPhase =
  | "completed"
  | "error"
  | "lead-capture"
  | "loading"
  | "not-your-turn"
  | "playing";

async function fetchGameSession(projectId: string): Promise<{
  error?: string;
  sessionId: string;
  state: Record<string, unknown>;
}> {
  const res = await fetch(`/api/play/${projectId}/session`, { method: "POST" });
  if (!res.ok) {
    const data = await res.json();
    return {
      error: (data.error as string) ?? "Failed to start game",
      sessionId: "",
      state: {},
    };
  }
  const data = await res.json();
  return {
    sessionId: data.sessionId as string,
    state: data.state as Record<string, unknown>,
  };
}

async function checkByodTurn(
  projectId: string,
  playerId: string
): Promise<boolean> {
  const res = await fetch(
    `/api/play/${projectId}/queue/status?playerId=${playerId}`
  );
  if (!res.ok) {
    return true;
  }
  const data = await res.json();
  return data.isCurrentPlayer as boolean;
}

async function advanceByodQueue(
  projectId: string,
  playerId: string
): Promise<void> {
  await fetch(`/api/play/${projectId}/queue/advance`, {
    body: JSON.stringify({ playerId, reason: "complete" }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
}

export function useControlModule(gameId: string) {
  const [Component, setComponent] = useState<ComponentType<GameProps> | null>(
    null
  );
  const [gameTranslations, setGameTranslations] = useState<
    Record<string, Record<string, string>> | undefined
  >(undefined);

  useEffect(() => {
    if (gameId === "prize-wheel") {
      import("@brandtivate/prize-wheel/control").then((mod) => {
        setComponent(
          () => mod.PrizeWheelControl as unknown as ComponentType<GameProps>
        );
      });
      import("@brandtivate/prize-wheel/translations").then((mod) => {
        setGameTranslations(mod.prizeWheelTranslations);
      });
    }
  }, [gameId]);

  return { Component, gameTranslations };
}

export function useByodPlayerInit(mode: Mode, projectId: string) {
  const playerIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (mode === "byod") {
      const stored = sessionStorage.getItem(`byod_player_${projectId}`);
      if (!stored) {
        window.location.href = `/play/${projectId}/join`;
        return;
      }
      playerIdRef.current = stored;
    }
  }, [mode, projectId]);

  return playerIdRef;
}

export function useSessionInit(
  project: ControlProjectData,
  playerIdRef: React.RefObject<string | null>,
  initialPhase: ControlPhase
) {
  const [phase, setPhase] = useState<ControlPhase>(initialPhase);
  const [sessionState, setSessionState] = useState<Record<string, unknown>>({});
  const [errorMessage, setErrorMessage] = useState("");
  const transportRef = useRef<ReturnType<
    typeof sseTransportFactory.create
  > | null>(null);
  if (transportRef.current === null && typeof window !== "undefined") {
    transportRef.current = sseTransportFactory.create(window.location.origin);
  }

  useEffect(() => {
    if (phase !== "loading") {
      return;
    }

    let cancelled = false;

    async function init() {
      const result = await fetchGameSession(project.projectId);
      if (cancelled) {
        return;
      }
      if (result.error) {
        setErrorMessage(result.error);
        setPhase("error");
        return;
      }

      setSessionState(result.state);
      transportRef.current!.connect(result.sessionId);
      transportRef.current!.subscribe((state: StatePayload) => {
        setSessionState(state as Record<string, unknown>);
      });

      // Reset stuck spinning state from a previous session
      if (result.state.spinning) {
        transportRef.current!.sendAction({ type: "reset" }).catch(() => undefined);
      }

      if (project.mode === "byod" && playerIdRef.current) {
        const isTurn = await checkByodTurn(
          project.projectId,
          playerIdRef.current
        );
        if (!isTurn) {
          setPhase("not-your-turn");
          return;
        }
      }

      setPhase("playing");
    }

    init().catch(() => {
      if (!cancelled) {
        setErrorMessage("Failed to connect to game server");
        setPhase("error");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [phase, project.projectId, project.mode, playerIdRef]);

  // Poll session state while spinning (fallback for SSE delivery)
  useEffect(() => {
    if (!sessionState.spinning) {
      return;
    }
    const interval = setInterval(async () => {
      try {
        const result = await fetchGameSession(project.projectId);
        if (!result.error && !result.state.spinning) {
          setSessionState(result.state);
        }
      } catch {
        // ignore
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [sessionState.spinning, project.projectId]);

  useEffect(() => {
    const transport = transportRef.current;
    return () => {
      transport?.disconnect();
    };
  }, []);

  return { errorMessage, phase, sessionState, setPhase, transportRef };
}

export function usePostSpinReset(
  project: ControlProjectData,
  playerIdRef: React.RefObject<string | null>,
  sessionState: Record<string, unknown>,
  setPhase: (phase: ControlPhase) => void,
  transportRef: React.RefObject<ReturnType<
    typeof sseTransportFactory.create
  > | null>,
  resetLeadData: () => void
) {
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    if (!sessionState.result || sessionState.spinning) {
      hasCompletedRef.current = false;
      return;
    }

    if (hasCompletedRef.current) {
      return;
    }

    hasCompletedRef.current = true;

    const celebrationMs =
      ((project.settings.celebrationDuration as number) || 2) * 1000;

    if (project.mode === "byod" && playerIdRef.current) {
      // BYOD: advance queue and show completed screen
      const timer = setTimeout(async () => {
        try {
          await advanceByodQueue(
            project.projectId,
            playerIdRef.current as string
          );
        } catch {
          // Non-critical
        }
        sessionStorage.removeItem(`byod_player_${project.projectId}`);
        sessionStorage.removeItem(`byod_session_${project.projectId}`);
        setPhase("completed");
      }, celebrationMs);

      return () => clearTimeout(timer);
    }

    // Single-control / kiosk: reset and show lead form again if enabled
    const timer = setTimeout(() => {
      transportRef.current?.sendAction({ type: "reset" }).catch(() => undefined);
      if (project.leadCapture.enabled) {
        resetLeadData();
        setPhase("lead-capture");
      }
    }, celebrationMs);

    return () => clearTimeout(timer);
  }, [
    project.mode,
    project.projectId,
    project.settings.celebrationDuration,
    project.leadCapture.enabled,
    sessionState.result,
    sessionState.spinning,
    playerIdRef,
    setPhase,
    transportRef,
    resetLeadData,
  ]);
}
