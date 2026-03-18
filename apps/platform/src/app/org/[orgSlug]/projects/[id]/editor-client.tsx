"use client";

import { MODE_CONFIGS } from "@brandtivate/modes/routing";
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
import { AudioTabContent } from "./_editor/audio-tab-content";
import { BrandingTab } from "./_editor/branding-tab";
import { ContentTab } from "./_editor/content-tab";
import { LeadCaptureTab } from "./_editor/lead-capture-tab";
import { LocaleSelectionTab } from "./_editor/locale-tab";
import { ModeSelectionTab } from "./_editor/mode-tab";
import { PrizeLibraryTab } from "./_editor/prize-tab";
import { SettingsTab } from "./_editor/settings-tab";
import { ThemeTabContent } from "./_editor/theme-tab-content";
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
          <ContentTab
            content={content}
            contentFieldOverrides={contentFieldOverrides}
            gameId={project.gameId}
            gameSchemas={gameSchemas}
            hasGameSchemas={hasGameSchemas}
            onContentChange={handleContentChange}
            persistEndpoint={persistEndpoint}
          />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent className="mt-6" value="settings">
          <SettingsTab
            gameId={project.gameId}
            gameSchemas={gameSchemas}
            hasGameSchemas={hasGameSchemas}
            onSettingsChange={handleSettingsChange}
            persistEndpoint={persistEndpoint}
            settings={settings}
          />
        </TabsContent>

        {/* Theme Tab */}
        <TabsContent className="mt-6" value="theme">
          <ThemeTabContent
            gameId={project.gameId}
            gameSchemas={gameSchemas}
            hasGameSchemas={hasGameSchemas}
            onPresetSelect={handlePresetSelect}
            onThemeChange={handleThemeChange}
            persistEndpoint={persistEndpoint}
            theme={theme}
            themePresets={themePresets}
          />
        </TabsContent>

        {/* Audio Tab */}
        <TabsContent className="mt-6" value="audio">
          <AudioTabContent
            audio={audio}
            audioPresets={audioPresets}
            gameId={project.gameId}
            gameSchemas={gameSchemas}
            hasGameSchemas={hasGameSchemas}
            onAudioChange={handleAudioChange}
            onAudioPresetSelect={handleAudioPresetSelect}
            persistEndpoint={persistEndpoint}
          />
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
