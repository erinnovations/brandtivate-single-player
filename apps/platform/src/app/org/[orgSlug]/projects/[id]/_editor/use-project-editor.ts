"use client";

import { useFieldPersist } from "@brandtivate/schema-renderer/use-field-persist";
import type { Dispatch, SetStateAction } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useFetch } from "../../../../../../hooks/use-fetch";
import {
  getAudioPresets,
  getGameSchemas,
  getThemePresets,
} from "../../../../../../lib/game-schemas";
import type {
  BrandingValues,
  LeadCaptureConfig,
  LeadCaptureField,
  SerializedPrize,
  SerializedProject,
} from "./types";

function useShallowMergeHandler(
  setter: Dispatch<SetStateAction<Record<string, unknown>>>
) {
  return useCallback(
    (path: string, value: unknown) => {
      setter((prev) => ({ ...prev, [path]: value }));
    },
    [setter]
  );
}

function usePresetHandler(
  setter: Dispatch<SetStateAction<Record<string, unknown>>>,
  persist: (key: string, value: unknown) => Promise<void>
) {
  return useCallback(
    (preset: Record<string, unknown>) => {
      setter(preset);
      for (const [key, value] of Object.entries(preset)) {
        persist(key, value).catch(() => undefined);
      }
    },
    [setter, persist]
  );
}

export function useProjectEditor(project: SerializedProject) {
  const [content, setContent] = useState(project.content);
  const [settings, setSettings] = useState(project.settings);
  const [theme, setTheme] = useState(project.theme);
  const [audio, setAudio] = useState(project.audio);
  const [branding, setBranding] = useState<BrandingValues>(
    project.branding as BrandingValues
  );
  const [leadCapture, setLeadCapture] = useState<LeadCaptureConfig>(() => {
    const defaultFields: LeadCaptureField[] = [
      { enabled: false, key: "name", required: false },
      { enabled: false, key: "email", required: false },
      { enabled: false, key: "phone", required: false },
      { enabled: false, key: "company", required: false },
    ];
    const existingFields = project.leadCapture.fields;
    if (existingFields.length === 0) {
      return {
        enabled: project.leadCapture.enabled,
        fields: defaultFields,
      };
    }
    return {
      enabled: project.leadCapture.enabled,
      fields: defaultFields.map((df) => {
        const existing = existingFields.find((f) => f.key === df.key);
        return existing ?? df;
      }),
    };
  });
  const [selectedMode, setSelectedMode] = useState(project.mode);
  const [selectedLocale, setSelectedLocale] = useState(
    project.locale || "en"
  );
  const [prizes, setPrizes] = useState<SerializedPrize[]>([]);

  const { data: fetchedPrizes } = useFetch<SerializedPrize[]>(
    `/api/projects/${project._id}/prizes`
  );
  useEffect(() => {
    if (fetchedPrizes) {
      setPrizes(fetchedPrizes);
    }
  }, [fetchedPrizes]);

  const contentFieldOverrides = useMemo(() => {
    const prizeOptions = prizes.map((p) => ({
      label: p.name,
      value: p._id,
    }));
    return {
      "segments.*.prizeId": {
        type: "select" as const,
        label: "Prize",
        selectOptions: [
          { label: "None (no prize)", value: "__none__" },
          ...prizeOptions,
        ],
      },
    };
  }, [prizes]);

  const gameSchemas = getGameSchemas(project.gameId);
  const themePresets = getThemePresets(project.gameId);
  const audioPresets = getAudioPresets(project.gameId);
  const persistEndpoint = `/api/projects/${project._id}`;
  const { persist: persistProject, statuses: projectStatuses } =
    useFieldPersist(persistEndpoint);
  const { persist: persistTheme } = useFieldPersist(
    `${persistEndpoint}?section=theme`
  );
  const { persist: persistAudio } = useFieldPersist(
    `${persistEndpoint}?section=audio`
  );

  const handleContentChange = useShallowMergeHandler(setContent);
  const handleSettingsChange = useShallowMergeHandler(setSettings);
  const handleThemeChange = useShallowMergeHandler(setTheme);
  const handleAudioChange = useShallowMergeHandler(setAudio);
  const handlePresetSelect = usePresetHandler(setTheme, persistTheme);
  const handleAudioPresetSelect = usePresetHandler(setAudio, persistAudio);

  const handleModeChange = useCallback(
    (mode: string) => {
      setSelectedMode(mode);
      persistProject("mode", mode).catch(() => undefined);
    },
    [persistProject]
  );

  const handleLocaleChange = useCallback(
    (locale: string) => {
      setSelectedLocale(locale);
      persistProject("locale", locale).catch(() => undefined);
    },
    [persistProject]
  );

  return {
    audio,
    audioPresets,
    branding,
    content,
    contentFieldOverrides,
    gameSchemas,
    handleAudioChange,
    handleAudioPresetSelect,
    handleContentChange,
    handleLocaleChange,
    handleModeChange,
    handlePresetSelect,
    handleSettingsChange,
    handleThemeChange,
    leadCapture,
    persistEndpoint,
    prizes,
    projectStatuses,
    selectedLocale,
    selectedMode,
    setBranding,
    setLeadCapture,
    setPrizes,
    settings,
    theme,
    themePresets,
  };
}
