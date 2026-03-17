"use client";

import { MODE_CONFIGS } from "@brandtivate/modes/routing";
import { SchemaRenderer } from "@brandtivate/schema-renderer/renderer";
import type { Mode } from "@brandtivate/shared-types/types";
import { Badge } from "@brandtivate/ui/components/badge";
import { Button } from "@brandtivate/ui/components/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@brandtivate/ui/components/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@brandtivate/ui/components/tabs";
import {
  ArrowLeft,
  BarChart3,
  Monitor,
  Smartphone,
  Square,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getAudioPresets,
  getGameSchemas,
  getThemePresets,
} from "../../../../../lib/game-schemas";
import { ActivateDialog, ActivationStatusBar } from "./_editor/activation";
import { AUDIO_FIELD_OVERRIDES, AudioPresetSelector, AudioPreview } from "./_editor/audio-tab";
import { BrandingTab } from "./_editor/branding-tab";
import { ContentPreview, NoSchemaPlaceholder } from "./_editor/content-preview";
import { LeadCaptureTab } from "./_editor/lead-capture-tab";
import { LocaleSelectionTab } from "./_editor/locale-tab";
import { ModeSelectionTab } from "./_editor/mode-tab";
import { PrizeLibraryTab } from "./_editor/prize-tab";
import { THEME_FIELD_OVERRIDES, ThemePresetSelector, ThemePreview } from "./_editor/theme-tab";
import type {
  ActivationData,
  BrandingValues,
  LeadCaptureConfig,
  LeadCaptureField,
  SerializedPrize,
  SerializedProject,
} from "./_editor/types";

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-500",
  archived: "bg-gray-400",
  draft: "bg-yellow-500",
};

interface ProjectEditorClientProps {
  creditBalance: number;
  hasGameSchemas: boolean;
  orgBranding: BrandingValues;
  orgId: string;
  orgSlug: string;
  project: SerializedProject;
  supportedModes: Mode[];
}

export function ProjectEditorClient({
  creditBalance: initialBalance,
  hasGameSchemas,
  orgBranding,
  orgId,
  orgSlug,
  project,
  supportedModes,
}: ProjectEditorClientProps) {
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
    // Merge with defaults to ensure all 4 fields exist
    return {
      enabled: project.leadCapture.enabled,
      fields: defaultFields.map((df) => {
        const existing = existingFields.find((f) => f.key === df.key);
        return existing ?? df;
      }),
    };
  });
  const [selectedMode, setSelectedMode] = useState(project.mode);
  const [selectedLocale, setSelectedLocale] = useState(project.locale || "en");
  const [localeSaveStatus, setLocaleSaveStatus] = useState<
    "error" | "idle" | "saved" | "saving"
  >("idle");
  const [modeSaveStatus, setModeSaveStatus] = useState<
    "error" | "idle" | "saved" | "saving"
  >("idle");
  const [projectStatus, setProjectStatus] = useState(project.status);
  const [creditBalance, setCreditBalance] = useState(initialBalance);
  const [prizes, setPrizes] = useState<SerializedPrize[]>([]);
  const [activation, setActivation] = useState<ActivationData | null>(null);
  const [showActivateDialog, setShowActivateDialog] = useState(false);
  const [activating, setActivating] = useState(false);
  const [activateOverage, setActivateOverage] = useState(false);
  const [activateAutoRenew, setActivateAutoRenew] = useState(false);
  const [activationError, setActivationError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [renewing, setRenewing] = useState(false);

  // Fetch current activation on mount
  useEffect(() => {
    async function fetchActivation() {
      try {
        const res = await fetch(`/api/activations?projectId=${project._id}`);
        if (res.ok) {
          const json = (await res.json()) as {
            activation: ActivationData | null;
          };
          setActivation(json.activation);
          if (json.activation?.status === "active") {
            setProjectStatus("active");
          }
        }
      } catch {
        // Ignore fetch errors
      }
    }
    fetchActivation().catch(() => undefined);
  }, [project._id]);

  useEffect(() => {
    fetch(`/api/projects/${project._id}/prizes`)
      .then((res) => res.json())
      .then((data: SerializedPrize[]) => setPrizes(data))
      .catch(() => undefined);
  }, [project._id]);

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

  // Check for credits_added query param (returning from Stripe)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("credits_added") === "true") {
      // Refresh balance
      fetch(`/api/orgs/${orgId}/billing`)
        .then((res) => res.json())
        .then((data: { balance: number }) => {
          setCreditBalance(data.balance);
        })
        .catch(() => undefined);
      // Clean up URL
      const url = new URL(window.location.href);
      url.searchParams.delete("credits_added");
      window.history.replaceState({}, "", url.toString());
    }
  }, [orgId]);

  const handleActivate = useCallback(async () => {
    setActivating(true);
    setActivationError("");
    try {
      const res = await fetch("/api/activations", {
        body: JSON.stringify({
          autoRenewEnabled: activateAutoRenew,
          overageEnabled: activateOverage,
          projectId: project._id,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (res.status === 402) {
        setActivationError("Insufficient credits. Please purchase more.");
        return;
      }

      if (!res.ok) {
        const json = (await res.json()) as { error: string };
        setActivationError(json.error || "Failed to activate");
        return;
      }

      const json = (await res.json()) as {
        activation: ActivationData;
        balance: number;
      };
      setActivation(json.activation);
      setCreditBalance(json.balance);
      setProjectStatus("active");
      setShowActivateDialog(false);
    } catch {
      setActivationError("Something went wrong");
    } finally {
      setActivating(false);
    }
  }, [activateAutoRenew, activateOverage, project._id]);

  const handleCancel = useCallback(async () => {
    if (!activation) {
      return;
    }
    setCancelling(true);
    try {
      const res = await fetch(`/api/activations/${activation._id}`, {
        body: JSON.stringify({ action: "cancel" }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      });
      if (res.ok) {
        setActivation(null);
        setProjectStatus("draft");
      }
    } catch {
      // Ignore
    } finally {
      setCancelling(false);
    }
  }, [activation]);

  const handleRenew = useCallback(async () => {
    if (!activation) {
      return;
    }
    setRenewing(true);
    try {
      const res = await fetch(`/api/activations/${activation._id}`, {
        body: JSON.stringify({ action: "renew" }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      });
      if (res.status === 402) {
        setActivationError("Insufficient credits for renewal.");
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as {
          balance: number;
          expiresAt: string;
        };
        setCreditBalance(json.balance);
        setActivation((prev) =>
          prev ? { ...prev, expiresAt: json.expiresAt, playCount: 0 } : prev
        );
      }
    } catch {
      // Ignore
    } finally {
      setRenewing(false);
    }
  }, [activation]);

  const handleBuyCredits = useCallback(
    async (packId: string) => {
      try {
        const res = await fetch("/api/stripe/checkout", {
          body: JSON.stringify({
            orgId,
            orgSlug,
            packId,
            projectId: project._id,
            returnTo: `/org/${orgSlug}/projects/${project._id}`,
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
        if (res.ok) {
          const json = (await res.json()) as { url: string };
          if (json.url) {
            window.location.href = json.url;
          }
        }
      } catch {
        // Ignore
      }
    },
    [orgId, orgSlug, project._id]
  );

  const gameSchemas = getGameSchemas(project.gameId);
  const themePresets = getThemePresets(project.gameId);
  const audioPresets = getAudioPresets(project.gameId);
  const persistEndpoint = `/api/projects/${project._id}`;

  const handleContentChange = useCallback((path: string, value: unknown) => {
    setContent((prev) => ({ ...prev, [path]: value }));
  }, []);

  const handleSettingsChange = useCallback((path: string, value: unknown) => {
    setSettings((prev) => ({ ...prev, [path]: value }));
  }, []);

  const handleThemeChange = useCallback((path: string, value: unknown) => {
    setTheme((prev) => ({ ...prev, [path]: value }));
  }, []);

  const handleAudioChange = useCallback((path: string, value: unknown) => {
    setAudio((prev) => ({ ...prev, [path]: value }));
  }, []);

  const handleAudioPresetSelect = useCallback(
    (preset: Record<string, unknown>) => {
      setAudio(preset);
      for (const [key, value] of Object.entries(preset)) {
        fetch(`${persistEndpoint}?section=audio`, {
          body: JSON.stringify({ path: key, value }),
          headers: { "Content-Type": "application/json" },
          method: "PATCH",
        }).catch(() => undefined);
      }
    },
    [persistEndpoint]
  );

  const handleModeChange = useCallback(
    (mode: string) => {
      setSelectedMode(mode);
      setModeSaveStatus("saving");
      fetch(persistEndpoint, {
        body: JSON.stringify({ path: "mode", value: mode }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then((res) => {
          if (res.ok) {
            setModeSaveStatus("saved");
            setTimeout(() => {
              setModeSaveStatus((prev) => (prev === "saved" ? "idle" : prev));
            }, 2000);
          } else {
            setModeSaveStatus("error");
          }
        })
        .catch(() => {
          setModeSaveStatus("error");
        });
    },
    [persistEndpoint]
  );

  const handleLocaleChange = useCallback(
    (locale: string) => {
      setSelectedLocale(locale);
      setLocaleSaveStatus("saving");
      fetch(persistEndpoint, {
        body: JSON.stringify({ path: "locale", value: locale }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then((res) => {
          if (res.ok) {
            setLocaleSaveStatus("saved");
            setTimeout(() => {
              setLocaleSaveStatus((prev) => (prev === "saved" ? "idle" : prev));
            }, 2000);
          } else {
            setLocaleSaveStatus("error");
          }
        })
        .catch(() => {
          setLocaleSaveStatus("error");
        });
    },
    [persistEndpoint]
  );

  const handlePresetSelect = useCallback(
    (preset: Record<string, unknown>) => {
      setTheme(preset);
      for (const [key, value] of Object.entries(preset)) {
        fetch(`${persistEndpoint}?section=theme`, {
          body: JSON.stringify({ path: key, value }),
          headers: { "Content-Type": "application/json" },
          method: "PATCH",
        }).catch(() => undefined);
      }
    },
    [persistEndpoint]
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link
          className="flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
          href={`/org/${orgSlug}/projects`}
        >
          <ArrowLeft className="size-4" />
          Projects
        </Link>
        <div className="h-5 w-px bg-border" />
        <h1 className="font-semibold text-xl tracking-tight">{project.name}</h1>
        <Badge
          className="gap-1.5"
          variant={projectStatus === "active" ? "default" : "secondary"}
        >
          <span
            className={`size-1.5 rounded-full ${STATUS_COLORS[projectStatus] ?? "bg-gray-400"}`}
          />
          {projectStatus}
        </Badge>
        <Select onValueChange={handleModeChange} value={selectedMode}>
          <SelectTrigger className="h-7 w-auto gap-1.5 rounded-full border px-3 text-xs font-medium">
            <SelectValue>
              {MODE_CONFIGS[selectedMode as keyof typeof MODE_CONFIGS]?.name ?? selectedMode}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {Object.entries(MODE_CONFIGS).map(([key, config]) => (
              <SelectItem key={key} value={key} textValue={config.name}>
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">{config.name}</span>
                  <span className="text-muted-foreground text-xs">{config.description}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="ml-auto flex items-center gap-2">
          <Link href={`/play/${project._id}/screen`} target="_blank">
            <Button className="gap-1.5" size="sm" variant="outline">
              <Monitor className="size-3.5" />
              Open Game
            </Button>
          </Link>
          <Link href={`/play/${project._id}/control`} target="_blank">
            <Button className="gap-1.5" size="sm" variant="outline">
              <Smartphone className="size-3.5" />
              Control Panel
            </Button>
          </Link>
          <Link href={`/org/${orgSlug}/projects/${project._id}/analytics`}>
            <Button className="gap-1.5" size="sm" variant="outline">
              <BarChart3 className="size-3.5" />
              Analytics
            </Button>
          </Link>
          {projectStatus !== "active" && (
            <Button
              className="gap-1.5"
              onClick={() => {
                setActivationError("");
                setShowActivateDialog(true);
              }}
              size="sm"
            >
              <Zap className="size-3.5" />
              Activate
            </Button>
          )}
          {projectStatus === "active" && activation && (
            <Button
              className="gap-1.5"
              disabled={cancelling}
              onClick={handleCancel}
              size="sm"
              variant="outline"
            >
              <Square className="size-3" />
              {cancelling ? "Deactivating..." : "Deactivate"}
            </Button>
          )}
        </div>
      </div>

      {/* Activation status bar */}
      {projectStatus === "active" && activation && (
        <ActivationStatusBar
          activation={activation}
          creditBalance={creditBalance}
          onRenew={handleRenew}
          renewing={renewing}
        />
      )}

      {/* Activation dialog */}
      <ActivateDialog
        activateAutoRenew={activateAutoRenew}
        activateOverage={activateOverage}
        activating={activating}
        creditBalance={creditBalance}
        error={activationError}
        onActivate={handleActivate}
        onBuyCredits={handleBuyCredits}
        onOpenChange={setShowActivateDialog}
        open={showActivateDialog}
        setActivateAutoRenew={setActivateAutoRenew}
        setActivateOverage={setActivateOverage}
      />

      {/* Tabbed editor */}
      <Tabs defaultValue="content">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="theme">Theme</TabsTrigger>
          <TabsTrigger value="audio">Audio</TabsTrigger>
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="lead-capture">Lead Capture</TabsTrigger>
          <TabsTrigger value="prizes">Prize Library</TabsTrigger>
          <TabsTrigger value="mode">Mode</TabsTrigger>
          <TabsTrigger value="language">Language</TabsTrigger>
        </TabsList>

        {/* Content Tab */}
        <TabsContent className="mt-6" value="content">
          <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
            <div>
              <h2 className="mb-4 font-medium text-lg">Game Content</h2>
              {gameSchemas?.contentSchema ? (
                <SchemaRenderer
                  fieldOverrides={contentFieldOverrides}
                  onValueChange={handleContentChange}
                  persistEndpoint={`${persistEndpoint}?section=content`}
                  schema={gameSchemas.contentSchema}
                  values={content}
                />
              ) : (
                <NoSchemaPlaceholder
                  gameId={project.gameId}
                  hasGameSchemas={hasGameSchemas}
                  section="content"
                />
              )}
            </div>
            {/* Preview panel */}
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h3 className="mb-3 font-medium text-muted-foreground text-sm">
                Preview
              </h3>
              <ContentPreview content={content} gameId={project.gameId} />
            </div>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent className="mt-6" value="settings">
          <h2 className="mb-4 font-medium text-lg">Game Settings</h2>
          {gameSchemas?.settingsSchema ? (
            <SchemaRenderer
              onValueChange={handleSettingsChange}
              persistEndpoint={`${persistEndpoint}?section=settings`}
              schema={gameSchemas.settingsSchema}
              values={settings}
            />
          ) : (
            <NoSchemaPlaceholder
              gameId={project.gameId}
              hasGameSchemas={hasGameSchemas}
              section="settings"
            />
          )}
        </TabsContent>

        {/* Theme Tab */}
        <TabsContent className="mt-6" value="theme">
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div>
              <h2 className="mb-4 font-medium text-lg">Theme</h2>
              {themePresets && themePresets.length > 0 && (
                <ThemePresetSelector
                  currentTheme={theme}
                  onSelect={handlePresetSelect}
                  presets={themePresets}
                />
              )}
              {gameSchemas?.themeSchema ? (
                <SchemaRenderer
                  fieldOverrides={THEME_FIELD_OVERRIDES}
                  onValueChange={handleThemeChange}
                  persistEndpoint={`${persistEndpoint}?section=theme`}
                  schema={gameSchemas.themeSchema}
                  values={theme}
                />
              ) : (
                <NoSchemaPlaceholder
                  gameId={project.gameId}
                  hasGameSchemas={hasGameSchemas}
                  section="theme"
                />
              )}
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h3 className="mb-3 font-medium text-muted-foreground text-sm">
                Preview
              </h3>
              <ThemePreview theme={theme} />
            </div>
          </div>
        </TabsContent>

        {/* Audio Tab */}
        <TabsContent className="mt-6" value="audio">
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div>
              <h2 className="mb-4 font-medium text-lg">Audio</h2>
              {audioPresets && audioPresets.length > 0 && (
                <AudioPresetSelector
                  currentAudio={audio}
                  onSelect={handleAudioPresetSelect}
                  presets={audioPresets}
                />
              )}
              {gameSchemas?.audioSchema ? (
                <SchemaRenderer
                  fieldOverrides={AUDIO_FIELD_OVERRIDES}
                  onValueChange={handleAudioChange}
                  persistEndpoint={`${persistEndpoint}?section=audio`}
                  schema={gameSchemas.audioSchema}
                  values={audio}
                />
              ) : (
                <NoSchemaPlaceholder
                  gameId={project.gameId}
                  hasGameSchemas={hasGameSchemas}
                  section="audio"
                />
              )}
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h3 className="mb-3 font-medium text-muted-foreground text-sm">
                Preview
              </h3>
              <AudioPreview audio={audio} />
            </div>
          </div>
        </TabsContent>

        {/* Branding Tab */}
        <TabsContent className="mt-6" value="branding">
          <BrandingTab
            orgBranding={orgBranding}
            persistEndpoint={`${persistEndpoint}?section=branding`}
            projectBranding={branding}
            setBranding={setBranding}
          />
        </TabsContent>

        {/* Lead Capture Tab */}
        <TabsContent className="mt-6" value="lead-capture">
          <LeadCaptureTab
            leadCapture={leadCapture}
            persistEndpoint={`${persistEndpoint}?section=leadCapture`}
            setLeadCapture={setLeadCapture}
          />
        </TabsContent>

        {/* Prize Library Tab */}
        <TabsContent className="mt-6" value="prizes">
          <PrizeLibraryTab onPrizesChange={setPrizes} projectId={project._id} />
        </TabsContent>

        {/* Mode Tab */}
        <TabsContent className="mt-6" value="mode">
          <ModeSelectionTab
            onModeChange={handleModeChange}
            saveStatus={modeSaveStatus}
            selectedMode={selectedMode}
            supportedModes={supportedModes}
          />
        </TabsContent>

        {/* Language Tab */}
        <TabsContent className="mt-6" value="language">
          <LocaleSelectionTab
            onLocaleChange={handleLocaleChange}
            saveStatus={localeSaveStatus}
            selectedLocale={selectedLocale}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
