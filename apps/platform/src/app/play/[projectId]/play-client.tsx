"use client";

import type { GameAction, GameProps } from "@brandtivate/game-registry/types";
import { createTranslator } from "@brandtivate/i18n/translate";
import type { Locale } from "@brandtivate/i18n/types";
import { TestModeWatermark } from "@brandtivate/modes/test-mode-watermark";
import type { Branding, LeadField, Mode } from "@brandtivate/shared-types/types";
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
import { LeadCaptureForm } from "./lead-capture-form";

export interface ProjectData {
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

type PlayPhase = "error" | "lead-capture" | "loading" | "playing";

/**
 * Dynamically load the game component and translations for a given gameId.
 */
function useGameModule(gameId: string) {
  const [GameComponent, setGameComponent] =
    useState<ComponentType<GameProps> | null>(null);
  const [gameTranslations, setGameTranslations] = useState<
    Record<string, Record<string, string>> | undefined
  >(undefined);

  useEffect(() => {
    if (gameId === "prize-wheel") {
      Promise.all([
        import("@brandtivate/prize-wheel/game"),
        import("@brandtivate/prize-wheel/translations"),
      ]).then(([gameMod, transMod]) => {
        setGameComponent(
          () => gameMod.PrizeWheelGame as unknown as ComponentType<GameProps>
        );
        setGameTranslations(transMod.prizeWheelTranslations);
      });
    }
  }, [gameId]);

  return { GameComponent, gameTranslations };
}

export function PlayClient({ project }: { project: ProjectData }) {
  const [phase, setPhase] = useState<PlayPhase>(
    project.leadCapture.enabled ? "lead-capture" : "loading"
  );
  const [sessionState, setSessionState] = useState<Record<string, unknown>>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [leadData, setLeadData] = useState<Record<string, string>>({});
  const leadDataRef = useRef(leadData);
  leadDataRef.current = leadData;
  const transportRef = useRef<ReturnType<
    typeof sseTransportFactory.create
  > | null>(null);
  const sessionCreatedRef = useRef(false);

  const { GameComponent, gameTranslations } = useGameModule(project.gameId);

  const t = useMemo(
    () =>
      createTranslator((project.locale || "en") as Locale, gameTranslations),
    [project.locale, gameTranslations]
  );

  function getTransport() {
    if (!transportRef.current) {
      transportRef.current = sseTransportFactory.create(
        window.location.origin
      );
    }
    return transportRef.current;
  }

  const createSession = useCallback(async () => {
    if (sessionCreatedRef.current && project.mode === "kiosk") {
      return;
    }

    try {
      const res = await fetch(`/api/play/${project.projectId}/session`, {
        method: "POST",
      });

      if (!res.ok) {
        const data = await res.json();
        setErrorMessage((data.error as string) ?? "Failed to start game");
        setPhase("error");
        return;
      }

      const data = await res.json();
      const sid = data.sessionId as string;
      setSessionState(data.state as Record<string, unknown>);
      sessionCreatedRef.current = true;

      const transport = getTransport();
      transport.connect(sid);
      transport.subscribe((state: StatePayload) => {
        setSessionState(state as Record<string, unknown>);
      });

      setPhase("playing");
    } catch {
      setErrorMessage("Failed to connect to game server");
      setPhase("error");
    }
  }, [project.projectId, project.mode]);

  useEffect(() => {
    if (phase === "loading") {
      createSession();
    }
  }, [phase, createSession]);

  useEffect(() => {
    return () => {
      transportRef.current?.disconnect();
    };
  }, []);

  // Auto-reset after spin completes (kiosk + on-demand)
  useEffect(() => {
    if (phase !== "playing" || sessionState.spinning || !sessionState.result) {
      return;
    }

    const celebrationMs =
      ((project.settings.celebrationDuration as number) || 2) * 1000;
    const timer = setTimeout(() => {
      getTransport().sendAction({ type: "reset" }).catch(() => undefined);
      // Show lead form again if enabled, otherwise stay on game
      if (project.leadCapture.enabled) {
        setLeadData({});
        setPhase("lead-capture");
      }
    }, celebrationMs);

    return () => clearTimeout(timer);
  }, [phase, sessionState.spinning, sessionState.result, project.settings.celebrationDuration, project.leadCapture.enabled]);

  const handleAction = useCallback((action: GameAction) => {
    const currentLeadData = leadDataRef.current;
    getTransport()
      .sendAction({
        ...action,
        payload: {
          ...action.payload,
          leadData:
            Object.keys(currentLeadData).length > 0
              ? currentLeadData
              : undefined,
        },
      })
      .catch(() => undefined);
  }, []);

  const handleLeadSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setPhase("loading");
    },
    []
  );

  if (phase === "error") {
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
          <h1
            style={{
              fontSize: "24px",
              fontWeight: 700,
              marginBottom: "8px",
            }}
          >
            {t("game.notAvailable")}
          </h1>
          <p style={{ color: "#666", fontSize: "16px" }}>{errorMessage}</p>
        </div>
      </div>
    );
  }

  if (phase === "lead-capture") {
    return (
      <LeadCaptureForm
        branding={project.branding}
        fields={project.leadCapture.fields}
        leadData={leadData}
        name={project.name}
        onSubmit={handleLeadSubmit}
        setLeadData={setLeadData}
        t={t}
      />
    );
  }

  if (phase === "loading" || !GameComponent) {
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
      <GameComponent
        audio={project.audio}
        branding={project.branding}
        content={project.content}
        interactive={true}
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
