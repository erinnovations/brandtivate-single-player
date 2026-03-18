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

import { STATUS_COLORS } from "../../../../../lib/constants/status";
import { ActivateDialog, ActivationStatusBar } from "./_editor/activation";
import { AUDIO_FIELD_OVERRIDES, AudioPresetSelector, AudioPreview } from "./_editor/audio-tab";
import { BrandingTab } from "./_editor/branding-tab";
import { ContentPreview, NoSchemaPlaceholder } from "./_editor/content-preview";
import { LeadCaptureTab } from "./_editor/lead-capture-tab";
import { LocaleSelectionTab } from "./_editor/locale-tab";
import { ModeSelectionTab } from "./_editor/mode-tab";
import { PrizeLibraryTab } from "./_editor/prize-tab";
import { THEME_FIELD_OVERRIDES, ThemePresetSelector, ThemePreview } from "./_editor/theme-tab";
import type { BrandingValues, SerializedProject } from "./_editor/types";
import { useActivation } from "./_editor/use-activation";
import { useProjectEditor } from "./_editor/use-project-editor";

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
  const {
    activateAutoRenew,
    activateOverage,
    activating,
    activation,
    activationError,
    cancelling,
    creditBalance,
    handleActivate,
    handleBuyCredits,
    handleCancel,
    handleRenew,
    openActivateDialog,
    projectStatus,
    renewing,
    setActivateAutoRenew,
    setActivateOverage,
    setShowActivateDialog,
    showActivateDialog,
  } = useActivation({
    initialBalance,
    orgId,
    orgSlug,
    projectId: project._id,
    projectStatus: project.status,
  });

  const {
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
  } = useProjectEditor(project);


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
            <Button className="gap-1.5" onClick={openActivateDialog} size="sm">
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
              {gameSchemas?.content ? (
                <SchemaRenderer
                  fieldOverrides={contentFieldOverrides}
                  onValueChange={handleContentChange}
                  persistEndpoint={`${persistEndpoint}?section=content`}
                  schema={gameSchemas.content}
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
          {gameSchemas?.settings ? (
            <SchemaRenderer
              onValueChange={handleSettingsChange}
              persistEndpoint={`${persistEndpoint}?section=settings`}
              schema={gameSchemas.settings}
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
              {gameSchemas?.theme ? (
                <SchemaRenderer
                  fieldOverrides={THEME_FIELD_OVERRIDES}
                  onValueChange={handleThemeChange}
                  persistEndpoint={`${persistEndpoint}?section=theme`}
                  schema={gameSchemas.theme}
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
              {gameSchemas?.audio ? (
                <SchemaRenderer
                  fieldOverrides={AUDIO_FIELD_OVERRIDES}
                  onValueChange={handleAudioChange}
                  persistEndpoint={`${persistEndpoint}?section=audio`}
                  schema={gameSchemas.audio}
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
            saveStatus={projectStatuses.mode ?? "idle"}
            selectedMode={selectedMode}
            supportedModes={supportedModes}
          />
        </TabsContent>

        {/* Language Tab */}
        <TabsContent className="mt-6" value="language">
          <LocaleSelectionTab
            onLocaleChange={handleLocaleChange}
            saveStatus={projectStatuses.locale ?? "idle"}
            selectedLocale={selectedLocale}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
