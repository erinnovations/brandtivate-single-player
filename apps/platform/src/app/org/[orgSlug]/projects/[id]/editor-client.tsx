"use client";

import { MODE_CONFIGS } from "@brandtivate/modes/routing";
import { SchemaRenderer } from "@brandtivate/schema-renderer/renderer";
import type { FieldOverride } from "@brandtivate/schema-renderer/types";
import type { Mode } from "@brandtivate/shared-types/types";
import { Badge } from "@brandtivate/ui/components/badge";
import { Button } from "@brandtivate/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@brandtivate/ui/components/dialog";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@brandtivate/ui/components/select";
import { Switch } from "@brandtivate/ui/components/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@brandtivate/ui/components/tabs";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Building2,
  Check,
  Clock,
  CreditCard,
  Gift,
  Loader2,
  Mail,
  Monitor,
  Package,
  Pause,
  Phone,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Smartphone,
  Square,
  Tablet,
  Trash2,
  Upload,
  User,
  Users,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  getAudioPresets,
  getGameSchemas,
  getThemePresets,
} from "../../../../../lib/game-schemas";

interface BrandingValues {
  backgroundColor?: string;
  backgroundImage?: string;
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

interface LeadCaptureField {
  enabled: boolean;
  key: string;
  required: boolean;
}

interface LeadCaptureConfig {
  enabled: boolean;
  fields: LeadCaptureField[];
}

interface SerializedProject {
  _id: string;
  audio: Record<string, unknown>;
  branding: Record<string, string | undefined>;
  content: Record<string, unknown>;
  gameId: string;
  leadCapture: LeadCaptureConfig;
  locale: string;
  mode: string;
  name: string;
  settings: Record<string, unknown>;
  status: string;
  theme: Record<string, unknown>;
}

interface ActivationData {
  _id: string;
  autoRenewEnabled: boolean;
  baseFeeCredits: number;
  expiresAt: string;
  includedPlays: number;
  overageEnabled: boolean;
  playCount: number;
  startsAt: string;
  status: string;
}

interface ProjectEditorClientProps {
  creditBalance: number;
  hasGameSchemas: boolean;
  orgBranding: BrandingValues;
  orgId: string;
  orgSlug: string;
  project: SerializedProject;
  supportedModes: Mode[];
}

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-500",
  archived: "bg-gray-400",
  draft: "bg-yellow-500",
};

const BASE_FEE_CREDITS = 50;
const INCLUDED_PLAYS = 500;

const CREDIT_PACKS = [
  { credits: 100, id: "pack_100", label: "100 Credits", price: "$10" },
  { credits: 500, id: "pack_500", label: "500 Credits", price: "$40" },
  {
    credits: 1000,
    id: "pack_1000",
    label: "1,000 Credits",
    price: "$70",
  },
];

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

const MODE_ICONS: Record<string, typeof Monitor> = {
  byod: QrCode,
  kiosk: Tablet,
  "on-demand": Smartphone,
  "single-control": Monitor,
};

const MODE_FEATURES: Record<string, string[]> = {
  byod: [
    "Big screen shows QR code and queue",
    "Players join from their own phones",
    "Turn-based queue with timeout",
    "Best for high-traffic booths",
  ],
  kiosk: [
    "Single device runs the game",
    "Direct touch interaction",
    "Auto-resets after each play",
    "Great for standalone kiosks",
  ],
  "on-demand": [
    "Each player gets their own session",
    "Players use their own devices",
    "No queue — all play simultaneously",
    "Ideal for online promotions",
  ],
  "single-control": [
    "Game displayed on big screen",
    "One player controls via phone",
    "Audience watches the action",
    "Perfect for stage events",
  ],
};

const LOCALE_OPTIONS: {
  description: string;
  flag: string;
  label: string;
  value: string;
}[] = [
  {
    description: "English (default)",
    flag: "🇬🇧",
    label: "English",
    value: "en",
  },
  {
    description: "Deutsch",
    flag: "🇩🇪",
    label: "German",
    value: "de",
  },
  {
    description: "Español",
    flag: "🇪🇸",
    label: "Spanish",
    value: "es",
  },
  {
    description: "Français",
    flag: "🇫🇷",
    label: "French",
    value: "fr",
  },
];

function LocaleSelectionTab({
  onLocaleChange,
  saveStatus,
  selectedLocale,
}: {
  onLocaleChange: (locale: string) => void;
  saveStatus: "error" | "idle" | "saved" | "saving";
  selectedLocale: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-medium text-lg">Player Language</h2>
          <p className="mt-1 text-muted-foreground text-sm">
            Set the language for player-facing content like forms, buttons, and
            queue messages.
          </p>
        </div>
        {saveStatus === "saving" && (
          <span className="flex items-center gap-1.5 text-muted-foreground text-sm">
            <Loader2 className="size-3.5 animate-spin" />
            Saving...
          </span>
        )}
        {saveStatus === "saved" && (
          <span className="flex items-center gap-1.5 text-green-600 text-sm">
            <Check className="size-3.5" />
            Saved
          </span>
        )}
        {saveStatus === "error" && (
          <span className="flex items-center gap-1.5 text-destructive text-sm">
            <X className="size-3.5" />
            Failed to save
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {LOCALE_OPTIONS.map((option) => {
          const isSelected = selectedLocale === option.value;
          return (
            <button
              className={`group relative flex items-center gap-4 rounded-xl border-2 p-4 text-left transition-all ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-muted-foreground/30 hover:bg-muted/50"
              }`}
              key={option.value}
              onClick={() => onLocaleChange(option.value)}
              type="button"
            >
              <span className="text-3xl">{option.flag}</span>
              <div>
                <div className="font-medium text-sm">{option.label}</div>
                <div className="text-muted-foreground text-xs">
                  {option.description}
                </div>
              </div>
              {isSelected && (
                <Check className="absolute top-3 right-3 size-4 text-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ModeSelectionTab({
  onModeChange,
  saveStatus,
  selectedMode,
  supportedModes,
}: {
  onModeChange: (mode: string) => void;
  saveStatus: "error" | "idle" | "saved" | "saving";
  selectedMode: string;
  supportedModes: Mode[];
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-medium text-lg">Play Mode</h2>
          <p className="mt-1 text-muted-foreground text-sm">
            Choose how players will interact with your game at the event.
          </p>
        </div>
        {saveStatus === "saving" && (
          <span className="flex items-center gap-1.5 text-muted-foreground text-sm">
            <Loader2 className="size-3.5 animate-spin" />
            Saving...
          </span>
        )}
        {saveStatus === "saved" && (
          <span className="flex items-center gap-1.5 text-green-600 text-sm">
            <Check className="size-3.5" />
            Saved
          </span>
        )}
        {saveStatus === "error" && (
          <span className="flex items-center gap-1.5 text-destructive text-sm">
            <X className="size-3.5" />
            Failed to save
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {supportedModes.map((mode) => {
          const config = MODE_CONFIGS[mode];
          const Icon = MODE_ICONS[mode] ?? Monitor;
          const features = MODE_FEATURES[mode] ?? [];
          const isSelected = selectedMode === mode;

          return (
            <button
              className={`group relative flex flex-col rounded-xl border-2 p-5 text-left transition-all ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border/60 bg-card hover:border-primary/30 hover:shadow-sm"
              }`}
              key={mode}
              onClick={() => onModeChange(mode)}
              type="button"
            >
              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3.5" />
                </div>
              )}

              {/* Icon + title */}
              <div className="flex items-center gap-3">
                <div
                  className={`flex size-10 items-center justify-center rounded-lg ${
                    isSelected
                      ? "bg-primary/10 text-primary"
                      : "bg-muted/60 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                  }`}
                >
                  <Icon className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{config.name}</h3>
                </div>
              </div>

              {/* Description */}
              <p className="mt-3 text-muted-foreground text-sm leading-relaxed">
                {config.description}
              </p>

              {/* Features */}
              <ul className="mt-3 space-y-1.5">
                {features.map((feature) => (
                  <li
                    className="flex items-start gap-2 text-muted-foreground text-xs"
                    key={feature}
                  >
                    <span
                      className={`mt-1 size-1.5 shrink-0 rounded-full ${
                        isSelected ? "bg-primary" : "bg-muted-foreground/40"
                      }`}
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Route info */}
              <div className="mt-4 flex flex-wrap gap-1.5 border-border/40 border-t pt-3">
                {config.routes.map((route) => (
                  <span
                    className="inline-flex items-center rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                    key={route.path || "/"}
                  >
                    {route.path || "/"}
                  </span>
                ))}
                {config.usesQueue && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-600">
                    <Users className="size-2.5" />
                    Queue
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mode-specific settings hint */}
      {selectedMode === "byod" && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="text-amber-700 text-sm">
            <strong>BYOD mode</strong> uses a player queue. You can configure
            the queue timeout in the <strong>Settings</strong> tab (how long a
            player has to act before their turn is skipped).
          </p>
        </div>
      )}

      {selectedMode === "single-control" && (
        <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">
          <p className="text-blue-700 text-sm">
            <strong>Single Control mode</strong> uses a separate screen and
            control device. Share the{" "}
            <code className="rounded bg-blue-500/10 px-1 py-0.5 text-xs">
              /screen
            </code>{" "}
            URL on the big display and{" "}
            <code className="rounded bg-blue-500/10 px-1 py-0.5 text-xs">
              /control
            </code>{" "}
            URL on the operator&apos;s device.
          </p>
        </div>
      )}
    </div>
  );
}

function ActivationStatusBar({
  activation,
  creditBalance,
  onRenew,
  renewing,
}: {
  activation: ActivationData;
  creditBalance: number;
  onRenew: () => void;
  renewing: boolean;
}) {
  const [timeRemaining, setTimeRemaining] = useState("");

  useEffect(() => {
    function update() {
      const now = Date.now();
      const expires = new Date(activation.expiresAt).getTime();
      const diff = expires - now;

      if (diff <= 0) {
        setTimeRemaining("Expired");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeRemaining(`${String(hours)}h ${String(minutes)}m`);
    }

    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, [activation.expiresAt]);

  const isExpired = timeRemaining === "Expired";
  const overPlays = activation.playCount > activation.includedPlays;

  return (
    <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-green-600" />
          <span className="font-medium text-green-800 text-sm dark:text-green-200">
            {isExpired ? "Activation expired" : `${timeRemaining} remaining`}
          </span>
        </div>
        <div className="h-4 w-px bg-green-300 dark:bg-green-700" />
        <div className="flex items-center gap-1.5 text-green-700 text-sm dark:text-green-300">
          <Play className="size-3.5" />
          {activation.playCount} / {activation.includedPlays} plays
          {overPlays && activation.overageEnabled && (
            <span className="ml-1 text-amber-600 text-xs">(overage)</span>
          )}
        </div>
        <div className="h-4 w-px bg-green-300 dark:bg-green-700" />
        <div className="flex items-center gap-1.5 text-green-700 text-sm dark:text-green-300">
          <CreditCard className="size-3.5" />
          {creditBalance} credits
        </div>
        {activation.autoRenewEnabled && (
          <>
            <div className="h-4 w-px bg-green-300 dark:bg-green-700" />
            <span className="text-green-600 text-xs">Auto-renew on</span>
          </>
        )}
        <div className="ml-auto">
          <Button
            disabled={renewing}
            onClick={onRenew}
            size="sm"
            variant="outline"
          >
            <RotateCcw className="mr-1.5 size-3" />
            {renewing ? "Renewing..." : "Renew (+24h)"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ActivateDialog({
  activateAutoRenew,
  activateOverage,
  activating,
  creditBalance,
  error,
  onActivate,
  onBuyCredits,
  onOpenChange,
  open,
  setActivateAutoRenew,
  setActivateOverage,
}: {
  activateAutoRenew: boolean;
  activateOverage: boolean;
  activating: boolean;
  creditBalance: number;
  error: string;
  onActivate: () => void;
  onBuyCredits: (packId: string) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  setActivateAutoRenew: (v: boolean) => void;
  setActivateOverage: (v: boolean) => void;
}) {
  const hasSufficientCredits = creditBalance >= BASE_FEE_CREDITS;

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Activate Project</DialogTitle>
          <DialogDescription>
            Activate this project for live use at your event. The activation
            lasts 24 hours.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Cost summary */}
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Base fee</span>
              <span className="font-medium text-sm">
                {BASE_FEE_CREDITS} credits
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm">Included plays</span>
              <span className="font-medium text-sm">{INCLUDED_PLAYS}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm">Duration</span>
              <span className="font-medium text-sm">24 hours</span>
            </div>
            <div className="mt-3 border-t pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Your balance</span>
                <span
                  className={`font-medium text-sm ${
                    hasSufficientCredits ? "text-green-600" : "text-destructive"
                  }`}
                >
                  {creditBalance} credits
                </span>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm" htmlFor="overage">
                  Allow overage
                </Label>
                <p className="text-muted-foreground text-xs">
                  Continue playing beyond included plays (extra credit cost)
                </p>
              </div>
              <Switch
                checked={activateOverage}
                id="overage"
                onCheckedChange={setActivateOverage}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm" htmlFor="auto-renew">
                  Auto-renew
                </Label>
                <p className="text-muted-foreground text-xs">
                  Automatically extend 24h at expiry if credits available
                </p>
              </div>
              <Switch
                checked={activateAutoRenew}
                id="auto-renew"
                onCheckedChange={setActivateAutoRenew}
              />
            </div>
          </div>

          {/* Insufficient credits warning */}
          {!hasSufficientCredits && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950">
              <div className="mb-2 flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-600" />
                <span className="font-medium text-amber-800 text-sm dark:text-amber-200">
                  Insufficient credits
                </span>
              </div>
              <p className="mb-3 text-amber-700 text-xs dark:text-amber-300">
                You need {BASE_FEE_CREDITS - creditBalance} more credits.
                Purchase a pack below:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {CREDIT_PACKS.map((pack) => (
                  <button
                    className="rounded-md border border-amber-300 bg-white px-2 py-1.5 text-xs transition-colors hover:bg-amber-50 dark:border-amber-700 dark:bg-amber-900 dark:hover:bg-amber-800"
                    key={pack.id}
                    onClick={() => onBuyCredits(pack.id)}
                    type="button"
                  >
                    <div className="font-medium">{pack.label}</div>
                    <div className="text-amber-600">{pack.price}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)} variant="outline">
            Cancel
          </Button>
          <Button
            className="gap-1.5"
            disabled={!hasSufficientCredits || activating}
            onClick={onActivate}
          >
            {activating ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Activating...
              </>
            ) : (
              <>
                <Zap className="size-3.5" />
                Activate ({BASE_FEE_CREDITS} credits)
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NoSchemaPlaceholder({
  gameId,
  hasGameSchemas,
  section,
}: {
  gameId: string;
  hasGameSchemas: boolean;
  section: string;
}) {
  if (!hasGameSchemas) {
    return (
      <div className="rounded-lg border border-border border-dashed p-8 text-center">
        <p className="text-muted-foreground">
          The game &ldquo;{gameId}&rdquo; is not yet registered in the game
          registry. {section} editing will be available once the game is
          implemented.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-border border-dashed p-8 text-center">
      <p className="text-muted-foreground">
        No {section} schema defined for this game.
      </p>
    </div>
  );
}

const THEME_FIELD_OVERRIDES: Record<string, FieldOverride> = {
  backgroundColor: { type: "color" },
  segmentFontSize: { max: 48, min: 8, step: 1, type: "slider" },
  wheelBorderColor: { type: "color" },
  wheelSize: { max: 1200, min: 200, step: 10, type: "slider" },
};

interface ThemePreset {
  name: string;
  values: Record<string, unknown>;
}

function ThemePresetSelector({
  currentTheme,
  onSelect,
  presets,
}: {
  currentTheme: Record<string, unknown>;
  onSelect: (values: Record<string, unknown>) => void;
  presets: ThemePreset[];
}) {
  return (
    <div className="mb-6">
      <h3 className="mb-2 font-medium text-sm">Theme Presets</h3>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const isActive =
            JSON.stringify(currentTheme) === JSON.stringify(preset.values);
          return (
            <button
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50 hover:bg-muted"
              }`}
              key={preset.name}
              onClick={() => onSelect(preset.values)}
              type="button"
            >
              <div className="flex gap-0.5">
                <div
                  className="size-3 rounded-full"
                  style={{
                    backgroundColor:
                      (preset.values.backgroundColor as string) || "#fff",
                  }}
                />
                <div
                  className="size-3 rounded-full"
                  style={{
                    backgroundColor:
                      (preset.values.wheelBorderColor as string) || "#000",
                  }}
                />
              </div>
              {preset.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ThemePreview({ theme }: { theme: Record<string, unknown> }) {
  const bgColor = (theme.backgroundColor as string) || "#ffffff";
  const borderColor = (theme.wheelBorderColor as string) || "#333333";
  const wheelSize = (theme.wheelSize as number) || 400;
  const fontSize = (theme.segmentFontSize as number) || 16;
  const pointer = (theme.pointerStyle as string) || "arrow";

  const displaySize = Math.min(wheelSize, 280);

  return (
    <div
      className="flex flex-col items-center gap-3 rounded-lg p-4"
      style={{ backgroundColor: bgColor }}
    >
      <div className="relative">
        {/* Wheel circle */}
        <div
          className="rounded-full"
          style={{
            border: `4px solid ${borderColor}`,
            height: displaySize,
            width: displaySize,
          }}
        >
          <div className="flex size-full items-center justify-center">
            <span
              className="text-center font-medium opacity-60"
              style={{
                color: borderColor,
                fontSize: `${fontSize}px`,
              }}
            >
              Wheel
            </span>
          </div>
        </div>
        {/* Pointer indicator */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
          {pointer === "diamond" ? (
            <div
              className="size-4 rotate-45"
              style={{ backgroundColor: borderColor }}
            />
          ) : (
            <div
              style={{
                borderLeft: "8px solid transparent",
                borderRight: "8px solid transparent",
                borderTop: `12px solid ${borderColor}`,
                height: 0,
                width: 0,
              }}
            />
          )}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2 text-xs">
        <span className="rounded bg-black/10 px-2 py-0.5">
          {String(wheelSize)}px
        </span>
        <span className="rounded bg-black/10 px-2 py-0.5">
          {String(fontSize)}px font
        </span>
        <span className="rounded bg-black/10 px-2 py-0.5">{pointer}</span>
      </div>
    </div>
  );
}

const AUDIO_FIELD_OVERRIDES: Record<string, FieldOverride> = {
  "backgroundMusic.url": {
    accept: "audio/*",
    label: "Audio File",
    type: "file",
  },
  "backgroundMusic.volume": {
    label: "Volume",
    max: 1,
    min: 0,
    step: 0.05,
    type: "slider",
  },
  "spinSound.url": { accept: "audio/*", label: "Audio File", type: "file" },
  "spinSound.volume": {
    label: "Volume",
    max: 1,
    min: 0,
    step: 0.05,
    type: "slider",
  },
  "winSound.url": { accept: "audio/*", label: "Audio File", type: "file" },
  "winSound.volume": {
    label: "Volume",
    max: 1,
    min: 0,
    step: 0.05,
    type: "slider",
  },
};

interface AudioPreset {
  name: string;
  values: Record<string, unknown>;
}

function AudioPresetSelector({
  currentAudio,
  onSelect,
  presets,
}: {
  currentAudio: Record<string, unknown>;
  onSelect: (values: Record<string, unknown>) => void;
  presets: AudioPreset[];
}) {
  return (
    <div className="mb-6">
      <h3 className="mb-2 font-medium text-sm">Audio Presets</h3>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const isActive =
            JSON.stringify(currentAudio) === JSON.stringify(preset.values);
          return (
            <button
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50 hover:bg-muted"
              }`}
              key={preset.name}
              onClick={() => onSelect(preset.values)}
              type="button"
            >
              <Volume2 className="size-3.5" />
              {preset.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AudioSlotPreview({
  label,
  slot,
}: {
  label: string;
  slot: Record<string, unknown> | undefined;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const url = slot?.url as string | undefined;
  const volume = (slot?.volume as number) ?? 0.5;

  const togglePlay = useCallback(() => {
    if (!(url && audioRef.current)) {
      return;
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.volume = volume;
      audioRef.current.play().catch(() => undefined);
      setPlaying(true);
    }
  }, [playing, url, volume]);

  const handleEnded = useCallback(() => {
    setPlaying(false);
  }, []);

  return (
    <div className="flex items-center gap-3 rounded-md border border-border p-3">
      <button
        className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-colors ${
          url
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "cursor-not-allowed bg-muted text-muted-foreground"
        }`}
        disabled={!url}
        onClick={togglePlay}
        type="button"
      >
        {playing ? (
          <Pause className="size-3.5" />
        ) : (
          <Play className="ml-0.5 size-3.5" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-sm">{label}</p>
        <p className="truncate text-muted-foreground text-xs">
          {url || "No audio set"}
        </p>
      </div>
      <span className="text-muted-foreground text-xs">
        {Math.round(volume * 100)}%
      </span>
      {url && (
        // biome-ignore lint/a11y/useMediaCaption: preview audio player, no captions needed
        <audio onEnded={handleEnded} ref={audioRef} src={url} />
      )}
    </div>
  );
}

function AudioPreview({ audio }: { audio: Record<string, unknown> }) {
  const spinSound = audio.spinSound as Record<string, unknown> | undefined;
  const winSound = audio.winSound as Record<string, unknown> | undefined;
  const backgroundMusic = audio.backgroundMusic as
    | Record<string, unknown>
    | undefined;

  return (
    <div className="grid gap-3">
      <AudioSlotPreview label="Spin Sound" slot={spinSound} />
      <AudioSlotPreview label="Win Sound" slot={winSound} />
      <AudioSlotPreview label="Background Music" slot={backgroundMusic} />
      {Boolean(backgroundMusic?.loop) && (
        <p className="text-center text-muted-foreground text-xs">
          Background music will loop
        </p>
      )}
    </div>
  );
}

type BrandingField = keyof BrandingValues;
type PersistStatus = "error" | "idle" | "saved" | "saving";

const BRANDING_FIELDS: {
  defaultColor: string;
  key: BrandingField;
  label: string;
  type: "color" | "text";
}[] = [
  { defaultColor: "", key: "logo", label: "Logo URL", type: "text" },
  {
    defaultColor: "#000000",
    key: "primaryColor",
    label: "Primary Color",
    type: "color",
  },
  {
    defaultColor: "#000000",
    key: "secondaryColor",
    label: "Secondary Color",
    type: "color",
  },
  {
    defaultColor: "#ffffff",
    key: "backgroundColor",
    label: "Background Color",
    type: "color",
  },
  {
    defaultColor: "",
    key: "backgroundImage",
    label: "Background Image URL",
    type: "text",
  },
];

function BrandingTab({
  orgBranding,
  persistEndpoint,
  projectBranding,
  setBranding,
}: {
  orgBranding: BrandingValues;
  persistEndpoint: string;
  projectBranding: BrandingValues;
  setBranding: React.Dispatch<React.SetStateAction<BrandingValues>>;
}) {
  const [statuses, setStatuses] = useState<Record<string, PersistStatus>>({});
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {}
  );

  const persistField = useCallback(
    (field: BrandingField, value: string | undefined) => {
      setStatuses((prev) => ({ ...prev, [field]: "saving" }));
      fetch(persistEndpoint, {
        body: JSON.stringify({ path: field, value: value ?? null }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then((res) => {
          if (res.ok) {
            setStatuses((prev) => ({ ...prev, [field]: "saved" }));
            setTimeout(() => {
              setStatuses((prev) =>
                prev[field] === "saved" ? { ...prev, [field]: "idle" } : prev
              );
            }, 2000);
          } else {
            setStatuses((prev) => ({ ...prev, [field]: "error" }));
          }
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, [field]: "error" }));
        });
    },
    [persistEndpoint]
  );

  const handleChange = useCallback(
    (field: BrandingField, value: string, immediate?: boolean) => {
      setBranding((prev) => ({ ...prev, [field]: value }));
      if (debounceTimers.current[field]) {
        clearTimeout(debounceTimers.current[field]);
      }
      if (immediate) {
        persistField(field, value);
      } else {
        debounceTimers.current[field] = setTimeout(() => {
          persistField(field, value);
        }, 500);
      }
    },
    [persistField, setBranding]
  );

  const handleClearOverride = useCallback(
    (field: BrandingField) => {
      setBranding((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
      persistField(field, undefined);
    },
    [persistField, setBranding]
  );

  const resolvedBranding: BrandingValues = {};
  for (const f of BRANDING_FIELDS) {
    resolvedBranding[f.key] =
      projectBranding[f.key] ?? orgBranding[f.key] ?? "";
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <h2 className="mb-1 font-medium text-lg">Branding</h2>
        <p className="mb-6 text-muted-foreground text-sm">
          Override org defaults per field. Clear an override to use the org
          default.
        </p>
        <div className="flex flex-col gap-5">
          {BRANDING_FIELDS.map((field) => {
            const hasOverride =
              projectBranding[field.key] !== undefined &&
              projectBranding[field.key] !== "";
            const orgValue = orgBranding[field.key] || "";
            const currentValue = projectBranding[field.key] ?? orgValue;
            const status = statuses[field.key] ?? "idle";

            return (
              <BrandingFieldRow
                currentValue={currentValue}
                defaultColor={field.defaultColor}
                fieldKey={field.key}
                fieldType={field.type}
                hasOverride={hasOverride}
                key={field.key}
                label={field.label}
                onChange={handleChange}
                onClear={handleClearOverride}
                orgValue={orgValue}
                status={status}
              />
            );
          })}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Preview
        </h3>
        <BrandingPreview branding={resolvedBranding} />
      </div>
    </div>
  );
}

function BrandingFieldRow({
  currentValue,
  defaultColor,
  fieldKey,
  fieldType,
  hasOverride,
  label,
  onChange,
  onClear,
  orgValue,
  status,
}: {
  currentValue: string;
  defaultColor: string;
  fieldKey: BrandingField;
  fieldType: "color" | "text";
  hasOverride: boolean;
  label: string;
  onChange: (field: BrandingField, value: string, immediate?: boolean) => void;
  onClear: (field: BrandingField) => void;
  orgValue: string;
  status: PersistStatus;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={`branding-${fieldKey}`}>{label}</Label>
        <div className="flex items-center gap-2">
          {status === "saving" && (
            <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
          )}
          {status === "saved" && <Check className="size-3.5 text-green-600" />}
          {status === "error" && <X className="size-3.5 text-destructive" />}
          {hasOverride && (
            <button
              className="flex items-center gap-1 rounded px-1.5 py-0.5 text-muted-foreground text-xs transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => onClear(fieldKey)}
              title="Clear override, use org default"
              type="button"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          )}
        </div>
      </div>
      {fieldType === "color" ? (
        <div className="flex gap-2">
          <input
            className="h-9 w-12 cursor-pointer rounded border border-input"
            id={`branding-${fieldKey}`}
            onChange={(e) => onChange(fieldKey, e.target.value, true)}
            type="color"
            value={currentValue || defaultColor}
          />
          <Input
            className="flex-1"
            onChange={(e) => onChange(fieldKey, e.target.value)}
            placeholder={orgValue || defaultColor}
            value={currentValue}
          />
        </div>
      ) : (
        <Input
          id={`branding-${fieldKey}`}
          onChange={(e) => onChange(fieldKey, e.target.value)}
          placeholder={orgValue || "https://..."}
          value={currentValue}
        />
      )}
      {orgValue && !hasOverride && (
        <p className="text-muted-foreground text-xs">
          Using org default
          {fieldType === "color" ? (
            <span className="ml-1 inline-flex items-center gap-1">
              <span
                className="inline-block size-2.5 rounded-full border border-border"
                style={{ backgroundColor: orgValue }}
              />
              {orgValue}
            </span>
          ) : (
            <span className="ml-1 truncate">{orgValue}</span>
          )}
        </p>
      )}
    </div>
  );
}

function BrandingPreview({ branding }: { branding: BrandingValues }) {
  const bgColor = branding.backgroundColor || "#ffffff";
  const primary = branding.primaryColor || "#000000";
  const secondary = branding.secondaryColor || "#666666";

  return (
    <div
      className="relative flex flex-col items-center gap-4 overflow-hidden rounded-lg p-6"
      style={{
        backgroundColor: bgColor,
        backgroundImage: branding.backgroundImage
          ? `url(${branding.backgroundImage})`
          : undefined,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      {branding.logo ? (
        // biome-ignore lint/a11y/useAltText: preview logo
        // biome-ignore lint/performance/noImgElement: external user-provided URL, next/image needs explicit loader
        // biome-ignore lint/correctness/useImageSize: constrained by CSS max-h/max-w
        <img
          className="max-h-16 max-w-[200px] object-contain"
          src={branding.logo}
        />
      ) : (
        <div className="flex h-16 w-[200px] items-center justify-center rounded border-2 border-current border-dashed opacity-30">
          <span className="text-sm">Logo</span>
        </div>
      )}
      <div className="flex gap-3">
        <div className="flex flex-col items-center gap-1">
          <div
            className="size-10 rounded-lg"
            style={{ backgroundColor: primary }}
          />
          <span className="text-xs opacity-70">Primary</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div
            className="size-10 rounded-lg"
            style={{ backgroundColor: secondary }}
          />
          <span className="text-xs opacity-70">Secondary</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div
            className="size-10 rounded-lg border border-border"
            style={{ backgroundColor: bgColor }}
          />
          <span className="text-xs opacity-70">Background</span>
        </div>
      </div>
      <div className="flex w-full flex-col gap-1.5">
        <div className="h-8 rounded-md" style={{ backgroundColor: primary }} />
        <div
          className="h-2 w-3/4 rounded"
          style={{ backgroundColor: secondary, opacity: 0.5 }}
        />
        <div
          className="h-2 w-1/2 rounded"
          style={{ backgroundColor: secondary, opacity: 0.3 }}
        />
      </div>
    </div>
  );
}

const LEAD_FIELD_LABELS: Record<string, string> = {
  company: "Company",
  email: "Email",
  name: "Name",
  phone: "Phone",
};

const LEAD_FIELD_PLACEHOLDERS: Record<string, string> = {
  company: "Acme Corp",
  email: "you@example.com",
  name: "John Doe",
  phone: "+1 (555) 000-0000",
};

const LEAD_FIELD_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  company: Building2,
  email: Mail,
  name: User,
  phone: Phone,
};

function LeadCaptureTab({
  leadCapture,
  persistEndpoint,
  setLeadCapture,
}: {
  leadCapture: LeadCaptureConfig;
  persistEndpoint: string;
  setLeadCapture: React.Dispatch<React.SetStateAction<LeadCaptureConfig>>;
}) {
  const [statuses, setStatuses] = useState<Record<string, PersistStatus>>({});

  const persistField = useCallback(
    (path: string, value: unknown) => {
      setStatuses((prev) => ({ ...prev, [path]: "saving" }));
      fetch(persistEndpoint, {
        body: JSON.stringify({ path, value }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then((res) => {
          if (res.ok) {
            setStatuses((prev) => ({ ...prev, [path]: "saved" }));
            setTimeout(() => {
              setStatuses((prev) =>
                prev[path] === "saved" ? { ...prev, [path]: "idle" } : prev
              );
            }, 2000);
          } else {
            setStatuses((prev) => ({ ...prev, [path]: "error" }));
          }
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, [path]: "error" }));
        });
    },
    [persistEndpoint]
  );

  const handleEnabledChange = useCallback(
    (enabled: boolean) => {
      setLeadCapture((prev) => ({ ...prev, enabled }));
      persistField("enabled", enabled);
    },
    [persistField, setLeadCapture]
  );

  const handleFieldToggle = useCallback(
    (key: string, enabled: boolean) => {
      let updatedFields: LeadCaptureField[];
      setLeadCapture((prev) => {
        updatedFields = prev.fields.map((f) =>
          f.key === key
            ? { ...f, enabled, required: enabled ? f.required : false }
            : f
        );
        return { ...prev, fields: updatedFields };
      });
      // Persist outside setState to avoid setting state during render
      queueMicrotask(() => persistField("fields", updatedFields!));
    },
    [persistField, setLeadCapture]
  );

  const handleRequiredToggle = useCallback(
    (key: string, required: boolean) => {
      let updatedFields: LeadCaptureField[];
      setLeadCapture((prev) => {
        updatedFields = prev.fields.map((f) =>
          f.key === key ? { ...f, required } : f
        );
        return { ...prev, fields: updatedFields };
      });
      queueMicrotask(() => persistField("fields", updatedFields!));
    },
    [persistField, setLeadCapture]
  );

  const enabledStatus = statuses.enabled ?? "idle";
  const fieldsStatus = statuses.fields ?? "idle";

  const activeFields = leadCapture.fields.filter((f) => f.enabled);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <h2 className="mb-1 font-medium text-lg">Lead Capture</h2>
        <p className="mb-6 text-muted-foreground text-sm">
          Collect player information before they play. Fields appear in the
          order shown below.
        </p>

        {/* Master enable/disable */}
        <div className="mb-6 flex items-center justify-between rounded-lg border border-border p-4">
          <div>
            <p className="font-medium text-sm">Enable Lead Capture</p>
            <p className="text-muted-foreground text-xs">
              Show a form before players can start playing
            </p>
          </div>
          <div className="flex items-center gap-2">
            <PersistIndicator status={enabledStatus} />
            <Switch
              checked={leadCapture.enabled}
              onCheckedChange={handleEnabledChange}
            />
          </div>
        </div>

        {/* Field configuration */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-sm">Fields</h3>
            <PersistIndicator status={fieldsStatus} />
          </div>
          {leadCapture.fields.map((field) => {
            const Icon = LEAD_FIELD_ICONS[field.key];
            return (
              <div
                className={`flex items-center gap-4 rounded-lg border p-4 transition-colors ${
                  field.enabled
                    ? "border-border bg-card"
                    : "border-border/50 bg-muted/30"
                }`}
                key={field.key}
              >
                {Icon && (
                  <Icon
                    className={`size-4 shrink-0 ${
                      field.enabled
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`font-medium text-sm ${
                      field.enabled ? "" : "text-muted-foreground"
                    }`}
                  >
                    {LEAD_FIELD_LABELS[field.key] ?? field.key}
                  </p>
                </div>
                {field.enabled && (
                  <div className="flex items-center gap-2">
                    <Label
                      className="text-muted-foreground text-xs"
                      htmlFor={`required-${field.key}`}
                    >
                      Required
                    </Label>
                    <Switch
                      checked={field.required}
                      id={`required-${field.key}`}
                      onCheckedChange={(v) =>
                        handleRequiredToggle(field.key, v)
                      }
                    />
                  </div>
                )}
                <Switch
                  checked={field.enabled}
                  onCheckedChange={(v) => handleFieldToggle(field.key, v)}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Preview panel */}
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Preview
        </h3>
        <LeadCapturePreview
          enabled={leadCapture.enabled}
          fields={activeFields}
        />
      </div>
    </div>
  );
}

function PersistIndicator({ status }: { status: PersistStatus }) {
  if (status === "saving") {
    return <Loader2 className="size-3.5 animate-spin text-muted-foreground" />;
  }
  if (status === "saved") {
    return <Check className="size-3.5 text-green-600" />;
  }
  if (status === "error") {
    return <X className="size-3.5 text-destructive" />;
  }
  return null;
}

function LeadCapturePreview({
  enabled,
  fields,
}: {
  enabled: boolean;
  fields: LeadCaptureField[];
}) {
  if (!enabled) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-muted-foreground text-sm">
          Lead capture is disabled
        </p>
        <p className="text-muted-foreground/70 text-xs">
          Players will go straight to the game
        </p>
      </div>
    );
  }

  if (fields.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-muted-foreground text-sm">No fields enabled</p>
        <p className="text-muted-foreground/70 text-xs">
          Enable at least one field to collect player data
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h4 className="mb-4 text-center font-semibold text-sm">
        Enter your details to play
      </h4>
      <div className="flex flex-col gap-3">
        {fields.map((field) => {
          const Icon = LEAD_FIELD_ICONS[field.key];
          return (
            <div className="flex flex-col gap-1" key={field.key}>
              <Label className="text-xs">
                {LEAD_FIELD_LABELS[field.key] ?? field.key}
                {field.required && (
                  <span className="ml-0.5 text-destructive">*</span>
                )}
              </Label>
              <div className="relative">
                {Icon && (
                  <Icon className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                )}
                <Input
                  className="pl-8"
                  disabled
                  placeholder={LEAD_FIELD_PLACEHOLDERS[field.key] ?? ""}
                />
              </div>
            </div>
          );
        })}
        <button
          className="mt-1 w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground text-sm"
          disabled
          type="button"
        >
          Start Playing
        </button>
      </div>
    </div>
  );
}

const CSV_SPLIT_RE = /[\n,]/;

interface SerializedPrize {
  _id: string;
  active: boolean;
  couponCodes: string[];
  image?: string;
  name: string;
  stock?: number;
  stockUsed: number;
  type: "physical" | "virtual";
}

function PrizeLibraryTab({ onPrizesChange, projectId }: { onPrizesChange?: (prizes: SerializedPrize[]) => void; projectId: string }) {
  const [prizes, setPrizes] = useState<SerializedPrize[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, PersistStatus>>({});
  const endpoint = `/api/projects/${projectId}/prizes`;

  // Fetch prizes on mount
  useEffect(() => {
    fetch(endpoint)
      .then((res) => res.json())
      .then((data: SerializedPrize[]) => {
        setPrizes(data);
        onPrizesChange?.(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [endpoint, onPrizesChange]);

  const handleCreate = useCallback(
    (data: Omit<SerializedPrize, "_id" | "stockUsed">) => {
      setStatuses((prev) => ({ ...prev, create: "saving" }));
      fetch(endpoint, {
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
        .then((res) => {
          if (res.ok) {
            return res.json();
          }
          throw new Error("Failed");
        })
        .then((prize: SerializedPrize) => {
          setPrizes((prev) => {
            const updated = [...prev, prize];
            onPrizesChange?.(updated);
            return updated;
          });
          setShowAddForm(false);
          setStatuses((prev) => ({ ...prev, create: "idle" }));
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, create: "error" }));
        });
    },
    [endpoint, onPrizesChange]
  );

  const handleUpdate = useCallback(
    (prizeId: string, updates: Partial<SerializedPrize>) => {
      setStatuses((prev) => ({ ...prev, [prizeId]: "saving" }));
      fetch(`${endpoint}/${prizeId}`, {
        body: JSON.stringify(updates),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then((res) => {
          if (res.ok) {
            return res.json();
          }
          throw new Error("Failed");
        })
        .then((updated: SerializedPrize) => {
          setPrizes((prev) => {
            const newPrizes = prev.map((p) => (p._id === prizeId ? updated : p));
            onPrizesChange?.(newPrizes);
            return newPrizes;
          });
          setStatuses((prev) => ({ ...prev, [prizeId]: "saved" }));
          setTimeout(() => {
            setStatuses((prev) =>
              prev[prizeId] === "saved" ? { ...prev, [prizeId]: "idle" } : prev
            );
          }, 2000);
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
        });
    },
    [endpoint, onPrizesChange]
  );

  const handleDelete = useCallback(
    (prizeId: string) => {
      setStatuses((prev) => ({ ...prev, [prizeId]: "saving" }));
      fetch(`${endpoint}/${prizeId}`, { method: "DELETE" })
        .then((res) => {
          if (res.ok) {
            setPrizes((prev) => {
              const updated = prev.filter((p) => p._id !== prizeId);
              onPrizesChange?.(updated);
              return updated;
            });
            if (editing === prizeId) {
              setEditing(null);
            }
          } else {
            setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
          }
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
        });
    },
    [editing, endpoint, onPrizesChange]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-medium text-lg">Prize Library</h2>
          <button
            className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
            onClick={() => {
              setShowAddForm(true);
              setEditing(null);
            }}
            type="button"
          >
            <Plus className="size-3.5" />
            Add Prize
          </button>
        </div>
        <p className="mb-6 text-muted-foreground text-sm">
          Manage prizes that can be referenced by game content like wheel
          segments.
        </p>

        {showAddForm && (
          <PrizeForm
            onCancel={() => setShowAddForm(false)}
            onSave={handleCreate}
            saving={statuses.create === "saving"}
          />
        )}

        {prizes.length === 0 && !showAddForm && (
          <div className="rounded-lg border border-border border-dashed p-8 text-center">
            <Gift className="mx-auto mb-2 size-8 text-muted-foreground/50" />
            <p className="text-muted-foreground text-sm">
              No prizes yet. Add a prize to get started.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {prizes.map((prize) => (
            <PrizeCard
              editing={editing === prize._id}
              key={prize._id}
              onDelete={() => handleDelete(prize._id)}
              onEdit={() =>
                setEditing(editing === prize._id ? null : prize._id)
              }
              onUpdate={(updates) => handleUpdate(prize._id, updates)}
              prize={prize}
              status={statuses[prize._id] ?? "idle"}
            />
          ))}
        </div>
      </div>

      {/* Summary panel */}
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Summary
        </h3>
        <PrizeSummary prizes={prizes} />
      </div>
    </div>
  );
}

function PrizeForm({
  initialValues,
  onCancel,
  onSave,
  saving,
}: {
  initialValues?: Partial<SerializedPrize>;
  onCancel: () => void;
  onSave: (data: Omit<SerializedPrize, "_id" | "stockUsed">) => void;
  saving?: boolean;
}) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [type, setType] = useState<"physical" | "virtual">(
    initialValues?.type ?? "physical"
  );
  const [image, setImage] = useState(initialValues?.image ?? "");
  const [stock, setStock] = useState(
    initialValues?.stock === undefined ? "" : String(initialValues.stock)
  );
  const [active, setActive] = useState(initialValues?.active ?? true);
  const [couponCodes, setCouponCodes] = useState(
    initialValues?.couponCodes?.join("\n") ?? ""
  );

  const handleSubmit = () => {
    if (!name.trim()) {
      return;
    }
    const codes = couponCodes
      .split("\n")
      .map((c) => c.trim())
      .filter(Boolean);
    onSave({
      active,
      couponCodes: type === "virtual" ? codes : [],
      image: image || undefined,
      name: name.trim(),
      stock: stock ? Number(stock) : undefined,
      type,
    });
  };

  return (
    <div className="mb-4 rounded-lg border border-border bg-card p-4">
      <h3 className="mb-3 font-medium text-sm">
        {initialValues ? "Edit Prize" : "New Prize"}
      </h3>
      <div className="flex flex-col gap-3">
        <div>
          <Label htmlFor="prize-name">Name</Label>
          <Input
            id="prize-name"
            onChange={(e) => setName(e.target.value)}
            placeholder="Prize name"
            value={name}
          />
        </div>
        <div>
          <Label htmlFor="prize-type">Type</Label>
          <div className="mt-1 flex gap-2">
            <button
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                type === "physical"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:bg-muted"
              }`}
              onClick={() => setType("physical")}
              type="button"
            >
              <Package className="size-3.5" />
              Physical
            </button>
            <button
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                type === "virtual"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:bg-muted"
              }`}
              onClick={() => setType("virtual")}
              type="button"
            >
              <Gift className="size-3.5" />
              Virtual
            </button>
          </div>
        </div>
        <div>
          <Label htmlFor="prize-image">Image URL</Label>
          <Input
            id="prize-image"
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://..."
            value={image}
          />
        </div>
        <div>
          <Label htmlFor="prize-stock">
            Stock count (leave empty for unlimited)
          </Label>
          <Input
            id="prize-stock"
            min="0"
            onChange={(e) => setStock(e.target.value)}
            placeholder="Unlimited"
            type="number"
            value={stock}
          />
        </div>
        {type === "virtual" && (
          <div>
            <Label htmlFor="prize-coupons">
              Coupon codes (one per line, or paste CSV)
            </Label>
            <textarea
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              id="prize-coupons"
              onChange={(e) => setCouponCodes(e.target.value)}
              placeholder={"CODE-001\nCODE-002\nCODE-003"}
              rows={4}
              value={couponCodes}
            />
            <CouponCsvUpload
              onImport={(codes) =>
                setCouponCodes((prev) =>
                  prev ? `${prev}\n${codes.join("\n")}` : codes.join("\n")
                )
              }
            />
          </div>
        )}
        <div className="flex items-center gap-2">
          <Switch
            checked={active}
            id="prize-active"
            onCheckedChange={setActive}
          />
          <Label htmlFor="prize-active">Active</Label>
        </div>
        <div className="flex gap-2">
          <button
            className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90 disabled:opacity-50"
            disabled={!name.trim() || saving}
            onClick={handleSubmit}
            type="button"
          >
            {saving && <Loader2 className="size-3.5 animate-spin" />}
            {initialValues ? "Save Changes" : "Create Prize"}
          </button>
          <button
            className="rounded-md border border-border px-4 py-2 text-sm transition-colors hover:bg-muted"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function CouponCsvUpload({
  onImport,
}: {
  onImport: (codes: string[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const codes = text
        .split(CSV_SPLIT_RE)
        .map((c) => c.trim())
        .filter(Boolean);
      onImport(codes);
    };
    reader.readAsText(file);
    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  return (
    <div className="mt-1">
      <input
        accept=".csv,.txt"
        className="hidden"
        onChange={handleFile}
        ref={fileRef}
        type="file"
      />
      <button
        className="flex items-center gap-1 text-muted-foreground text-xs transition-colors hover:text-foreground"
        onClick={() => fileRef.current?.click()}
        type="button"
      >
        <Upload className="size-3" />
        Import from CSV
      </button>
    </div>
  );
}

function PrizeCard({
  editing,
  onDelete,
  onEdit,
  onUpdate,
  prize,
  status,
}: {
  editing: boolean;
  onDelete: () => void;
  onEdit: () => void;
  onUpdate: (updates: Partial<SerializedPrize>) => void;
  prize: SerializedPrize;
  status: PersistStatus;
}) {
  const stockDisplay =
    prize.stock === undefined
      ? "Unlimited"
      : `${String(prize.stockUsed)}/${String(prize.stock)}`;

  const couponDisplay =
    prize.type === "virtual"
      ? `${String(prize.couponCodes.length)} codes`
      : null;

  if (editing) {
    return (
      <PrizeForm
        initialValues={prize}
        onCancel={onEdit}
        onSave={(data) => {
          onUpdate(data);
          onEdit();
        }}
      />
    );
  }

  return (
    <div
      className={`flex items-center gap-4 rounded-lg border p-4 transition-colors ${
        prize.active ? "border-border bg-card" : "border-border/50 bg-muted/30"
      }`}
    >
      {prize.image ? (
        <Image
          alt={prize.name}
          className="size-10 shrink-0 rounded-md object-cover"
          height={40}
          src={prize.image}
          width={40}
        />
      ) : (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
          {prize.type === "virtual" ? (
            <Gift className="size-4 text-muted-foreground" />
          ) : (
            <Package className="size-4 text-muted-foreground" />
          )}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className={`font-medium text-sm ${
              prize.active ? "" : "text-muted-foreground"
            }`}
          >
            {prize.name}
          </p>
          {!prize.active && (
            <span className="rounded bg-muted px-1.5 py-0.5 text-muted-foreground text-xs">
              Inactive
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-muted-foreground text-xs">
          <span className="capitalize">{prize.type}</span>
          <span>Stock: {stockDisplay}</span>
          {couponDisplay && <span>{couponDisplay}</span>}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <PersistIndicator status={status} />
        <Switch
          checked={prize.active}
          onCheckedChange={(v) => onUpdate({ active: v })}
        />
        <button
          className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={onEdit}
          title="Edit"
          type="button"
        >
          <RotateCcw className="size-3.5" />
        </button>
        <button
          className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          onClick={onDelete}
          title="Delete"
          type="button"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function PrizeSummary({ prizes }: { prizes: SerializedPrize[] }) {
  const total = prizes.length;
  const activeCount = prizes.filter((p) => p.active).length;
  const physical = prizes.filter((p) => p.type === "physical").length;
  const virtual = prizes.filter((p) => p.type === "virtual").length;
  const totalCoupons = prizes.reduce((sum, p) => sum + p.couponCodes.length, 0);

  if (total === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-muted-foreground text-sm">No prizes configured</p>
        <p className="text-muted-foreground/70 text-xs">
          Add prizes to reference them in game content
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <span className="text-muted-foreground text-sm">Total prizes</span>
        <span className="font-medium text-sm">{String(total)}</span>
      </div>
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <span className="text-muted-foreground text-sm">Active</span>
        <span className="font-medium text-sm">
          {String(activeCount)} / {String(total)}
        </span>
      </div>
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <span className="text-muted-foreground text-sm">Physical</span>
        <span className="font-medium text-sm">{String(physical)}</span>
      </div>
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <span className="text-muted-foreground text-sm">Virtual</span>
        <span className="font-medium text-sm">{String(virtual)}</span>
      </div>
      {totalCoupons > 0 && (
        <div className="flex items-center justify-between rounded-md border border-border p-3">
          <span className="text-muted-foreground text-sm">
            Total coupon codes
          </span>
          <span className="font-medium text-sm">{String(totalCoupons)}</span>
        </div>
      )}
      <div className="mt-2">
        <h4 className="mb-2 font-medium text-muted-foreground text-xs">
          Prize IDs for game content
        </h4>
        <div className="flex flex-col gap-1">
          {prizes
            .filter((p) => p.active)
            .map((p) => (
              <div
                className="flex items-center gap-2 rounded bg-muted px-2 py-1"
                key={p._id}
              >
                <span className="truncate text-xs">{p.name}</span>
                <code className="ml-auto shrink-0 font-mono text-muted-foreground text-xs">
                  {p._id}
                </code>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

function ContentPreview({
  content,
  gameId: _gameId,
}: {
  content: Record<string, unknown>;
  gameId: string;
}) {
  // When a game's PreviewComponent is available, render it here.
  // For now, show a JSON preview of the content data.
  const segments = content.segments as Record<string, unknown>[] | undefined;

  if (segments && segments.length > 0) {
    return (
      <div className="grid gap-2">
        {segments.map((seg, i) => (
          <div
            className="flex items-center gap-2 rounded-md border border-border p-2"
            key={`seg-${String(i)}`}
          >
            <div
              className="size-6 shrink-0 rounded"
              style={{
                backgroundColor: (seg.color as string) || "#e5e7eb",
              }}
            />
            <span className="truncate text-sm">
              {(seg.label as string) || `Segment ${String(i + 1)}`}
            </span>
            {seg.probability !== undefined && (
              <span className="ml-auto text-muted-foreground text-xs">
                {String(seg.probability)}%
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (Object.keys(content).length === 0) {
    return (
      <p className="text-center text-muted-foreground text-sm">
        No content configured yet.
      </p>
    );
  }

  return (
    <pre className="overflow-auto rounded-md bg-muted p-3 text-xs">
      {JSON.stringify(content, null, 2)}
    </pre>
  );
}
