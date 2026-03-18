"use client";

import type { GameAction, GameProps } from "@brandtivate/game-registry/types";
import { createTranslator } from "@brandtivate/i18n/translate";
import type { Locale } from "@brandtivate/i18n/types";
import { ScreenMode } from "@brandtivate/modes/screen";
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

interface ScreenProjectData {
  audio: Record<string, unknown>;
  branding: Branding;
  content: Record<string, unknown>;
  gameId: string;
  isDraft: boolean;
  locale: string;
  mode: Mode;
  name: string;
  projectId: string;
  settings: Record<string, unknown>;
  theme: Record<string, unknown>;
}

type ScreenPhase = "error" | "loading" | "playing";

function useGameComponent(gameId: string) {
  const [GameComponent, setGameComponent] =
    useState<ComponentType<GameProps> | null>(null);

  useEffect(() => {
    if (gameId === "prize-wheel") {
      import("@brandtivate/prize-wheel/game").then((mod) => {
        setGameComponent(
          () => mod.PrizeWheelGame as unknown as ComponentType<GameProps>
        );
      });
    }
  }, [gameId]);

  return GameComponent;
}

export function ScreenClient({ project }: { project: ScreenProjectData }) {
  const [phase, setPhase] = useState<ScreenPhase>("loading");
  const [sessionState, setSessionState] = useState<Record<string, unknown>>({});
  const [errorMessage, setErrorMessage] = useState("");
  const transportRef = useRef<ReturnType<typeof sseTransportFactory.create> | null>(null);
  if (transportRef.current === null && typeof window !== "undefined") {
    transportRef.current = sseTransportFactory.create(window.location.origin);
  }

  const GameComponent = useGameComponent(project.gameId);

  const t = useMemo(
    () => createTranslator((project.locale || "en") as Locale),
    [project.locale]
  );

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const res = await fetch(`/api/play/${project.projectId}/session`, {
          method: "POST",
        });

        if (!res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setErrorMessage((data.error as string) ?? "Failed to start game");
            setPhase("error");
          }
          return;
        }

        const data = await res.json();
        const sid = data.sessionId as string;

        if (!cancelled) {
          setSessionState(data.state as Record<string, unknown>);

          const transport = transportRef.current!;
          transport.connect(sid);
          transport.subscribe((state: StatePayload) => {
            setSessionState(state as Record<string, unknown>);
          });

          setPhase("playing");
        }
      } catch {
        if (!cancelled) {
          setErrorMessage("Failed to connect to game server");
          setPhase("error");
        }
      }
    }

    init();

    return () => {
      cancelled = true;
    };
  }, [project.projectId]);

  useEffect(() => {
    const transport = transportRef.current;
    return () => {
      transport?.disconnect();
    };
  }, []);

  const handleAction = useCallback((action: GameAction) => {
    transportRef.current?.sendAction({ ...action }).catch(() => undefined);
  }, []);

  const baseUrl = typeof window === "undefined" ? "" : window.location.origin;
  const qrUrl =
    project.mode === "byod"
      ? `${baseUrl}/play/${project.projectId}/join`
      : `${baseUrl}/play/${project.projectId}/control`;

  if (phase === "error") {
    return (
      <div
        style={{
          alignItems: "center",
          backgroundColor: "#000",
          color: "#fff",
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
              fontSize: "32px",
              fontWeight: 700,
              marginBottom: "12px",
            }}
          >
            {t("game.notAvailable")}
          </h1>
          <p style={{ color: "#999", fontSize: "18px" }}>{errorMessage}</p>
        </div>
      </div>
    );
  }

  if (phase === "loading" || !GameComponent) {
    return (
      <div
        style={{
          alignItems: "center",
          backgroundColor:
            (project.branding.backgroundColor as string) ?? "#000",
          display: "flex",
          flexDirection: "column",
          fontFamily: "system-ui, sans-serif",
          gap: "16px",
          height: "100dvh",
          justifyContent: "center",
        }}
      >
        {project.branding.logo && (
          // biome-ignore lint/performance/noImgElement: dynamic CDN URLs from user branding
          <img
            alt={project.name}
            height={80}
            src={project.branding.logo}
            style={{
              height: "80px",
              objectFit: "contain",
            }}
            width={240}
          />
        )}
        <p style={{ color: "#999", fontSize: "20px" }}>{t("game.loading")}</p>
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
      <ScreenMode
        gameData={{
          audio: project.audio,
          branding: project.branding,
          content: project.content,
          onAction: handleAction,
          sessionState,
          settings: project.settings,
          theme: project.theme,
        }}
        GameComponent={GameComponent}
        qrUrl={qrUrl}
        showQr={true}
        t={t}
      />
      {project.isDraft && <TestModeWatermark />}
    </div>
  );
}
