"use client";

import type { GameAction, GameProps } from "@brandtivate/game-registry/types";
import { createTranslator } from "@brandtivate/i18n/translate";
import type { Locale } from "@brandtivate/i18n/types";
import { ControlMode } from "@brandtivate/modes/control";
import { TestModeWatermark } from "@brandtivate/modes/test-mode-watermark";
import type { Branding, Mode } from "@brandtivate/shared-types/types";
import type { StatePayload } from "@brandtivate/transport/adapter";
import { sseTransportFactory } from "@brandtivate/transport/sse";
import {
  type ComponentType,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface LeadField {
  enabled: boolean;
  key: string;
  required: boolean;
}

interface ControlProjectData {
  audio: Record<string, unknown>;
  branding: Branding;
  content: Record<string, unknown>;
  gameId: string;
  isDraft: boolean;
  leadCapture: {
    enabled: boolean;
    fields: LeadField[];
  };
  locale: string;
  mode: Mode;
  name: string;
  projectId: string;
  settings: Record<string, unknown>;
  theme: Record<string, unknown>;
}

type ControlPhase =
  | "completed"
  | "error"
  | "lead-capture"
  | "loading"
  | "not-your-turn"
  | "playing";

const FIELD_LABEL_KEYS: Record<string, string> = {
  company: "lead.fieldCompany",
  email: "lead.fieldEmail",
  name: "lead.fieldName",
  phone: "lead.fieldPhone",
};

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

function useControlModule(gameId: string) {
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

function useByodPlayerInit(mode: Mode, projectId: string) {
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

function useSessionInit(
  project: ControlProjectData,
  playerIdRef: React.RefObject<string | null>,
  initialPhase: ControlPhase
) {
  const [phase, setPhase] = useState<ControlPhase>(initialPhase);
  const [sessionState, setSessionState] = useState<Record<string, unknown>>({});
  const [errorMessage, setErrorMessage] = useState("");
  const transportRef = useRef<ReturnType<typeof sseTransportFactory.create> | null>(null);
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

function usePostSpinReset(
  project: ControlProjectData,
  playerIdRef: React.RefObject<string | null>,
  sessionState: Record<string, unknown>,
  setPhase: (phase: ControlPhase) => void,
  transportRef: React.RefObject<ReturnType<typeof sseTransportFactory.create> | null>,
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

function ErrorView({ message }: { message: string }) {
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        fontFamily: "system-ui, sans-serif",
        height: "100dvh",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <div>
        <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>
          Game Not Available
        </h1>
        <p style={{ color: "#666", fontSize: "16px" }}>{message}</p>
      </div>
    </div>
  );
}

function NotYourTurnView({
  primaryColor,
  projectId,
}: {
  primaryColor: string;
  projectId: string;
}) {
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        fontFamily: "system-ui, sans-serif",
        gap: "16px",
        height: "100dvh",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: "24px", fontWeight: 700 }}>Not Your Turn Yet</h1>
      <p style={{ color: "#666", fontSize: "16px" }}>
        Please wait for your turn or rejoin the queue.
      </p>
      <a
        href={`/play/${projectId}/join`}
        style={{
          backgroundColor: primaryColor,
          borderRadius: "8px",
          color: "white",
          display: "inline-block",
          fontSize: "16px",
          fontWeight: 600,
          padding: "12px 24px",
          textDecoration: "none",
        }}
      >
        Back to Queue
      </a>
    </div>
  );
}

function CompletedView({
  branding,
  name,
  primaryColor,
}: {
  branding: Branding;
  name: string;
  primaryColor: string;
}) {
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        fontFamily: "system-ui, sans-serif",
        gap: "16px",
        height: "100dvh",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      {branding.logo && (
        // biome-ignore lint/performance/noImgElement: dynamic CDN URLs
        <img
          alt={name}
          height={60}
          src={branding.logo}
          style={{ height: "60px", objectFit: "contain" }}
          width={200}
        />
      )}
      <h1 style={{ color: primaryColor, fontSize: "28px", fontWeight: 700 }}>
        Thanks for playing!
      </h1>
      <p style={{ color: "#666", fontSize: "16px" }}>Your turn is complete.</p>
    </div>
  );
}

export function ControlClient({ project }: { project: ControlProjectData }) {
  const playerIdRef = useByodPlayerInit(project.mode, project.projectId);
  const { Component: ControlComponent, gameTranslations } = useControlModule(
    project.gameId
  );

  const t = useMemo(
    () =>
      createTranslator((project.locale || "en") as Locale, gameTranslations),
    [project.locale, gameTranslations]
  );

  // BYOD already collects lead data during the join flow, so skip lead capture
  const needsLeadCapture =
    project.leadCapture.enabled && project.mode !== "byod";
  const initialPhase: ControlPhase = needsLeadCapture
    ? "lead-capture"
    : "loading";

  const [leadData, setLeadData] = useState<Record<string, string>>({});

  const { errorMessage, phase, sessionState, setPhase, transportRef } =
    useSessionInit(project, playerIdRef, initialPhase);

  const resetLeadData = useCallback(() => setLeadData({}), []);
  usePostSpinReset(project, playerIdRef, sessionState, setPhase, transportRef, resetLeadData);

  const handleAction = useCallback(
    (action: GameAction) => {
      const playerId = playerIdRef.current;
      transportRef.current
        ?.sendAction({
          ...action,
          payload: {
            ...action.payload,
            ...(playerId ? { playerId } : {}),
            ...(Object.keys(leadData).length > 0
              ? { leadData }
              : {}),
          },
        })
        .catch(() => undefined);
    },
    [playerIdRef, transportRef, leadData]
  );

  const handleLeadSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setPhase("loading");
    },
    [setPhase]
  );

  const primaryColor = project.branding.primaryColor ?? "#2563eb";

  if (phase === "error") {
    return <ErrorView message={errorMessage} />;
  }

  if (phase === "not-your-turn") {
    return (
      <NotYourTurnView
        primaryColor={primaryColor}
        projectId={project.projectId}
      />
    );
  }

  if (phase === "completed") {
    return (
      <CompletedView
        branding={project.branding}
        name={project.name}
        primaryColor={primaryColor}
      />
    );
  }

  if (phase === "lead-capture") {
    const enabledFields = project.leadCapture.fields.filter((f) => f.enabled);

    return (
      <div
        style={{
          alignItems: "center",
          display: "flex",
          fontFamily: "system-ui, sans-serif",
          height: "100dvh",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <form
          onSubmit={handleLeadSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            maxWidth: "400px",
            width: "100%",
          }}
        >
          {project.branding.logo && (
            // biome-ignore lint/performance/noImgElement: dynamic CDN URLs from user branding
            <img
              alt={project.name}
              height={60}
              src={project.branding.logo}
              style={{
                height: "60px",
                marginBottom: "8px",
                objectFit: "contain",
              }}
              width={200}
            />
          )}
          <h2
            style={{
              fontSize: "20px",
              fontWeight: 700,
              textAlign: "center",
            }}
          >
            {project.name}
          </h2>
          <p
            style={{
              color: "#666",
              fontSize: "14px",
              textAlign: "center",
            }}
          >
            {t("lead.enterDetails")}
          </p>

          {enabledFields.map((field) => {
            const labelKey = FIELD_LABEL_KEYS[field.key];
            const label = labelKey ? t(labelKey) : field.key;
            return (
              <div key={field.key}>
                <label
                  htmlFor={`lead-${field.key}`}
                  style={{
                    display: "block",
                    fontSize: "14px",
                    fontWeight: 500,
                    marginBottom: "4px",
                  }}
                >
                  {label}
                  {field.required && (
                    <span style={{ color: "#dc2626" }}> *</span>
                  )}
                </label>
                <input
                  id={`lead-${field.key}`}
                  name={field.key}
                  onChange={(e) =>
                    setLeadData((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  placeholder={t("placeholder.enterYour", {
                    field: label.toLowerCase(),
                  })}
                  required={field.required}
                  style={{
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "16px",
                    padding: "10px 12px",
                    width: "100%",
                  }}
                  type={field.key === "email" ? "email" : "text"}
                  value={leadData[field.key] ?? ""}
                />
              </div>
            );
          })}

          <button
            style={{
              backgroundColor: primaryColor,
              border: "none",
              borderRadius: "6px",
              color: "white",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: 600,
              marginTop: "8px",
              padding: "12px",
            }}
            type="submit"
          >
            {t("lead.playNow")}
          </button>
        </form>
      </div>
    );
  }

  if (phase === "loading" || !ControlComponent) {
    return (
      <div
        style={{
          alignItems: "center",
          display: "flex",
          fontFamily: "system-ui, sans-serif",
          height: "100dvh",
          justifyContent: "center",
        }}
      >
        <p style={{ color: "#666", fontSize: "18px" }}>{t("game.loading")}</p>
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100dvh",
        overflow: "hidden",
        position: "relative",
        width: "100vw",
      }}
    >
      <ControlMode
        audio={project.audio}
        branding={project.branding}
        ControlComponent={ControlComponent}
        content={project.content}
        onAction={handleAction}
        sessionState={sessionState}
        settings={project.settings}
        t={t}
        theme={project.theme}
      />
      {project.isDraft && <TestModeWatermark />}
    </div>
  );
}
