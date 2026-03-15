"use client";

import { createTranslator } from "@brandtivate/i18n/translate";
import type { Locale } from "@brandtivate/i18n/types";
import { JoinMode } from "@brandtivate/modes/join";
import { TestModeWatermark } from "@brandtivate/modes/test-mode-watermark";
import type { Branding, Mode } from "@brandtivate/shared-types/types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface LeadField {
  enabled: boolean;
  key: string;
  required: boolean;
}

interface JoinProjectData {
  branding: Branding;
  isDraft: boolean;
  leadCapture: {
    enabled: boolean;
    fields: LeadField[];
  };
  locale: string;
  mode: Mode;
  name: string;
  projectId: string;
}

interface QueuePositionInfo {
  message: string;
  position: number;
}

type JoinPhase = "error" | "form" | "redirecting" | "waiting";

export function JoinClient({ project }: { project: JoinProjectData }) {
  const [phase, setPhase] = useState<JoinPhase>("form");
  const [queuePosition, setQueuePosition] = useState<QueuePositionInfo | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState("");
  const playerIdRef = useRef<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const t = useMemo(
    () => createTranslator((project.locale || "en") as Locale),
    [project.locale]
  );

  const startPolling = useCallback(
    (playerId: string) => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
      }

      const poll = async () => {
        try {
          const res = await fetch(
            `/api/play/${project.projectId}/queue/status?playerId=${playerId}`
          );
          if (!res.ok) {
            return;
          }

          const data = await res.json();
          const isCurrentPlayer = data.isCurrentPlayer as boolean;
          const position = data.position as number;
          const message = data.message as string;

          setQueuePosition({ message, position });

          if (isCurrentPlayer) {
            setPhase("redirecting");
            if (pollRef.current) {
              clearInterval(pollRef.current);
            }
            sessionStorage.setItem(
              `byod_player_${project.projectId}`,
              playerId
            );
            sessionStorage.setItem(
              `byod_session_${project.projectId}`,
              data.sessionId as string
            );
            window.location.href = `/play/${project.projectId}/control`;
          } else if (!(data.inQueue as boolean)) {
            if (pollRef.current) {
              clearInterval(pollRef.current);
            }
            setPhase("form");
            setQueuePosition(null);
          }
        } catch {
          // Silently retry on next interval
        }
      };

      poll();
      pollRef.current = setInterval(poll, 2000);
    },
    [project.projectId]
  );

  useEffect(() => {
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
      }
    };
  }, []);

  const handleJoin = useCallback(
    async (playerName: string, leadData?: Record<string, string>) => {
      try {
        const res = await fetch(`/api/play/${project.projectId}/queue/join`, {
          body: JSON.stringify({ leadData, playerName }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });

        if (!res.ok) {
          const data = await res.json();
          setErrorMessage((data.error as string) ?? "Failed to join queue");
          setPhase("error");
          return;
        }

        const data = await res.json();
        const playerId = data.playerId as string;
        playerIdRef.current = playerId;

        setQueuePosition({
          message: data.message as string,
          position: data.position as number,
        });

        if (data.isCurrentPlayer as boolean) {
          setPhase("redirecting");
          sessionStorage.setItem(`byod_player_${project.projectId}`, playerId);
          sessionStorage.setItem(
            `byod_session_${project.projectId}`,
            data.sessionId as string
          );
          window.location.href = `/play/${project.projectId}/control`;
        } else {
          setPhase("waiting");
          startPolling(playerId);
        }
      } catch {
        setErrorMessage("Failed to connect to server");
        setPhase("error");
      }
    },
    [project.projectId, startPolling]
  );

  const primaryColor = project.branding.primaryColor ?? "#2563eb";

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
            {t("join.somethingWrong")}
          </h1>
          <p style={{ color: "#666", fontSize: "16px" }}>{errorMessage}</p>
          <button
            onClick={() => {
              setPhase("form");
              setErrorMessage("");
            }}
            style={{
              backgroundColor: primaryColor,
              border: "none",
              borderRadius: "8px",
              color: "white",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: 600,
              marginTop: "16px",
              padding: "12px 24px",
            }}
            type="button"
          >
            {t("join.tryAgain")}
          </button>
        </div>
      </div>
    );
  }

  if (phase === "redirecting") {
    return (
      <div
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          fontFamily: "system-ui, sans-serif",
          gap: "12px",
          height: "100dvh",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            color: primaryColor,
            fontSize: "24px",
            fontWeight: 700,
          }}
        >
          {t("join.yourTurn")}
        </div>
        <p style={{ color: "#666", fontSize: "16px" }}>
          {t("join.redirecting")}
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "relative",
      }}
    >
      <JoinMode
        baseUrl=""
        leadCaptureEnabled={project.leadCapture.enabled}
        leadFields={project.leadCapture.fields}
        onJoin={handleJoin}
        projectId={project.projectId}
        queuePosition={phase === "waiting" ? queuePosition : null}
        sessionId=""
        t={t}
      />
      {project.isDraft && <TestModeWatermark />}
    </div>
  );
}
