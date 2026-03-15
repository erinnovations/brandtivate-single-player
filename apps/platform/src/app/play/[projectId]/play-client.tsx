"use client";

import type { GameAction, GameProps } from "@brandtivate/game-registry/types";
import { createTranslator } from "@brandtivate/i18n/translate";
import type { Locale } from "@brandtivate/i18n/types";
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

interface ProjectData {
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

const FIELD_LABEL_KEYS: Record<string, string> = {
  company: "lead.fieldCompany",
  email: "lead.fieldEmail",
  name: "lead.fieldName",
  phone: "lead.fieldPhone",
};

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
      import("@brandtivate/prize-wheel/game").then((mod) => {
        setGameComponent(
          () => mod.PrizeWheelGame as unknown as ComponentType<GameProps>
        );
      });
      import("@brandtivate/prize-wheel/translations").then((mod) => {
        setGameTranslations(mod.prizeWheelTranslations);
      });
    }
  }, [gameId]);

  return { GameComponent, gameTranslations };
}

export function PlayClient({ project }: { project: ProjectData }) {
  const [phase, setPhase] = useState<PlayPhase>(
    project.leadCapture.enabled ? "lead-capture" : "loading"
  );
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionState, setSessionState] = useState<Record<string, unknown>>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [leadData, setLeadData] = useState<Record<string, string>>({});
  const transportRef = useRef(
    sseTransportFactory.create(window.location.origin)
  );
  const sessionCreatedRef = useRef(false);

  const { GameComponent, gameTranslations } = useGameModule(project.gameId);

  const t = useMemo(
    () =>
      createTranslator((project.locale || "en") as Locale, gameTranslations),
    [project.locale, gameTranslations]
  );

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
      setSessionId(sid);
      setSessionState(data.state as Record<string, unknown>);
      sessionCreatedRef.current = true;

      const transport = transportRef.current;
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
    const transport = transportRef.current;
    return () => {
      transport.disconnect();
    };
  }, []);

  // Auto-reset after spin completes (kiosk + on-demand)
  useEffect(() => {
    if (!sessionId || sessionState.spinning || !sessionState.result) {
      return;
    }

    const celebrationMs =
      ((project.settings.celebrationDuration as number) || 2) * 1000;
    const timer = setTimeout(() => {
      transportRef.current.sendAction({ type: "reset" }).catch(() => undefined);
      // Show lead form again if enabled, otherwise stay on game
      if (project.leadCapture.enabled) {
        setLeadData({});
        setPhase("lead-capture");
      }
    }, celebrationMs);

    return () => clearTimeout(timer);
  }, [sessionId, sessionState.spinning, sessionState.result, project.settings.celebrationDuration, project.leadCapture.enabled]);

  const handleAction = useCallback(
    (action: GameAction) => {
      transportRef.current
        .sendAction({
          ...action,
          payload: {
            ...action.payload,
            leadData: Object.keys(leadData).length > 0 ? leadData : undefined,
          },
        })
        .catch(() => undefined);
    },
    [leadData]
  );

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
              backgroundColor: project.branding.primaryColor ?? "#2563eb",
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
