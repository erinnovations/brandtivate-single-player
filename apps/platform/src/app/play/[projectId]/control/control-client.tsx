"use client";

import type { GameAction } from "@brandtivate/game-registry/types";
import { createTranslator } from "@brandtivate/i18n/translate";
import type { Locale } from "@brandtivate/i18n/types";
import { ControlMode } from "@brandtivate/modes/control";
import { TestModeWatermark } from "@brandtivate/modes/test-mode-watermark";
import type { Branding, LeadField, Mode } from "@brandtivate/shared-types/types";
import { useCallback, useMemo, useState } from "react";
import { LeadCaptureForm } from "../lead-capture-form";
import {
  type ControlPhase,
  useByodPlayerInit,
  useControlModule,
  usePostSpinReset,
  useSessionInit,
} from "./control-hooks";
import { CompletedView, ErrorView, NotYourTurnView } from "./control-views";

export interface ControlProjectData {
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
  usePostSpinReset(
    project,
    playerIdRef,
    sessionState,
    setPhase,
    transportRef,
    resetLeadData
  );

  const handleAction = useCallback(
    (action: GameAction) => {
      const playerId = playerIdRef.current;
      transportRef.current
        ?.sendAction({
          ...action,
          payload: {
            ...action.payload,
            ...(playerId ? { playerId } : {}),
            ...(Object.keys(leadData).length > 0 ? { leadData } : {}),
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
        ControlComponent={ControlComponent}
        gameData={{
          audio: project.audio,
          branding: project.branding,
          content: project.content,
          onAction: handleAction,
          sessionState,
          settings: project.settings,
          theme: project.theme,
        }}
        t={t}
      />
      {project.isDraft && <TestModeWatermark />}
    </div>
  );
}
