"use client";

import { Badge } from "@brandtivate/ui/components/badge";
import { Button } from "@brandtivate/ui/components/button";
import { Input } from "@brandtivate/ui/components/input";
import Link from "next/link";
import { useMemo, useState } from "react";

interface ProjectData {
  _id: string;
  content: Record<string, unknown>;
  createdAt: string;
  gameId: string;
  mode: string;
  name: string;
  status: string;
  theme: Record<string, unknown>;
  updatedAt: string;
}

interface ProjectsClientProps {
  orgId: string;
  orgSlug: string;
  projects: ProjectData[];
}

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Active", value: "active" },
  { label: "Archived", value: "archived" },
] as const;

const STATUS_STYLES: Record<
  string,
  { className: string; dot: string; label: string }
> = {
  active: {
    className:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    dot: "bg-emerald-500",
    label: "Active",
  },
  archived: {
    className:
      "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20",
    dot: "bg-zinc-400",
    label: "Archived",
  },
  draft: {
    className:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    dot: "bg-amber-500",
    label: "Draft",
  },
};

const MODE_LABELS: Record<string, string> = {
  byod: "BYOD",
  kiosk: "Kiosk",
  "on-demand": "On-Demand",
  "single-control": "Single Control",
};

const GAME_LABELS: Record<string, string> = {
  "prize-wheel": "Prize Wheel",
};

function getGameLabel(gameId: string): string {
  return GAME_LABELS[gameId] ?? gameId;
}

function getModeLabel(mode: string): string {
  return MODE_LABELS[mode] ?? mode;
}

function getRelativeTime(dateStr: string): string {
  if (!dateStr) {
    return "";
  }
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);

  if (diffMin < 1) {
    return "just now";
  }
  if (diffMin < 60) {
    return `${String(diffMin)}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return `${String(diffHr)}h ago`;
  }
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) {
    return `${String(diffDay)}d ago`;
  }
  return date.toLocaleDateString();
}

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.draft;
  if (!style) {
    return null;
  }
  return (
    <Badge
      className={`gap-1.5 border px-2 py-0.5 font-medium text-[11px] ${style.className}`}
      variant="outline"
    >
      <span className={`inline-block size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </Badge>
  );
}

function GamePreviewPlaceholder({ gameId }: { gameId: string }) {
  const colors: Record<string, { from: string; to: string; via: string }> = {
    "prize-wheel": {
      from: "from-violet-500/20",
      to: "to-fuchsia-500/20",
      via: "via-indigo-500/20",
    },
  };
  const palette = colors[gameId] ?? {
    from: "from-sky-500/20",
    to: "to-cyan-500/20",
    via: "via-blue-500/20",
  };

  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${palette.from} ${palette.via} ${palette.to}`}
    >
      {gameId === "prize-wheel" ? (
        <svg
          className="size-16 text-violet-500/40"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          viewBox="0 0 48 48"
        >
          <title>Prize Wheel</title>
          <circle cx="24" cy="24" r="18" />
          <circle cx="24" cy="24" r="3" />
          <line x1="24" x2="24" y1="6" y2="21" />
          <line x1="24" x2="24" y1="27" y2="42" />
          <line x1="6" x2="21" y1="24" y2="24" />
          <line x1="27" x2="42" y1="24" y2="24" />
          <line x1="11.3" x2="21" y1="11.3" y2="21" />
          <line x1="27" x2="36.7" y1="27" y2="36.7" />
          <line x1="36.7" x2="27" y1="11.3" y2="21" />
          <line x1="21" x2="11.3" y1="27" y2="36.7" />
        </svg>
      ) : (
        <svg
          className="size-16 text-sky-500/40"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          viewBox="0 0 48 48"
        >
          <title>Game</title>
          <rect height="28" rx="4" width="36" x="6" y="10" />
          <circle cx="24" cy="24" r="6" />
        </svg>
      )}
    </div>
  );
}

function ProjectCard({
  orgSlug,
  project,
}: {
  orgSlug: string;
  project: ProjectData;
}) {
  return (
    <Link
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-md"
      href={`/org/${orgSlug}/projects/${project._id}`}
    >
      {/* Preview area */}
      <div className="relative aspect-[16/10] overflow-hidden border-border/40 border-b bg-muted/30">
        <GamePreviewPlaceholder gameId={project.gameId} />
        {/* Status badge overlay */}
        <div className="absolute top-2.5 right-2.5">
          <StatusBadge status={project.status} />
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col gap-2 px-4 py-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-semibold text-foreground text-sm leading-tight transition-colors group-hover:text-primary">
            {project.name}
          </h3>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded bg-muted/60 px-1.5 py-0.5 font-medium">
            {getGameLabel(project.gameId)}
          </span>
          <span className="text-border">|</span>
          <span>{getModeLabel(project.mode)}</span>
        </div>

        <div className="mt-auto pt-1 text-[11px] text-muted-foreground/70">
          Updated {getRelativeTime(project.updatedAt)}
        </div>
      </div>
    </Link>
  );
}

function NewProjectCard({ orgSlug }: { orgSlug: string }) {
  return (
    <Link
      className="group flex flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border-2 border-border/60 border-dashed bg-card/50 py-12 transition-all duration-200 hover:border-primary/40 hover:bg-primary/[0.02] hover:shadow-sm"
      href={`/org/${orgSlug}/projects/new`}
    >
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-110">
        <svg
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <title>Add</title>
          <line x1="12" x2="12" y1="5" y2="19" />
          <line x1="5" x2="19" y1="12" y2="12" />
        </svg>
      </div>
      <span className="font-medium text-muted-foreground text-sm transition-colors group-hover:text-foreground">
        New Project
      </span>
    </Link>
  );
}

function EmptyState({ orgSlug }: { orgSlug: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-border/50 border-dashed bg-muted/20 px-8 py-20">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <svg
          className="size-8"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <title>No projects</title>
          <rect height="18" rx="2" width="18" x="3" y="3" />
          <path d="M3 9h18" />
          <path d="M9 21V9" />
        </svg>
      </div>
      <h3 className="mt-5 font-semibold text-foreground text-lg">
        No projects yet
      </h3>
      <p className="mt-1.5 max-w-sm text-center text-muted-foreground text-sm">
        Create your first game project to get started. Pick a game, customize
        it, and activate it for your event.
      </p>
      <Button asChild className="mt-6" size="lg">
        <Link href={`/org/${orgSlug}/projects/new`}>
          <svg
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <title>Add</title>
            <line x1="12" x2="12" y1="5" y2="19" />
            <line x1="5" x2="19" y1="12" y2="12" />
          </svg>
          Create Project
        </Link>
      </Button>
    </div>
  );
}

export function ProjectsClient({ orgSlug, projects }: ProjectsClientProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let result = projects;
    if (statusFilter !== "all") {
      result = result.filter((p) => p.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q));
    }
    return result;
  }, [projects, statusFilter, search]);

  const hasAnyProjects = projects.length > 0;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">Projects</h1>
          <p className="mt-1 text-muted-foreground text-sm">
            {projects.length === 0
              ? "Get started by creating your first project."
              : `${String(projects.length)} project${projects.length === 1 ? "" : "s"}`}
          </p>
        </div>
        {hasAnyProjects && (
          <Button asChild>
            <Link href={`/org/${orgSlug}/projects/new`}>
              <svg
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <title>Add</title>
                <line x1="12" x2="12" y1="5" y2="19" />
                <line x1="5" x2="19" y1="12" y2="12" />
              </svg>
              New Project
            </Link>
          </Button>
        )}
      </div>

      {/* Filters */}
      {hasAnyProjects && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Status filter tabs */}
          <div className="flex gap-1 rounded-lg bg-muted/50 p-1">
            {STATUS_FILTERS.map((f) => (
              <button
                className={`rounded-md px-3 py-1.5 font-medium text-sm transition-all ${
                  statusFilter === f.value
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                type="button"
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <svg
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <title>Search</title>
              <circle cx="11" cy="11" r="8" />
              <line x1="21" x2="16.65" y1="21" y2="16.65" />
            </svg>
            <Input
              className="w-full pl-9 sm:w-64"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              type="search"
              value={search}
            />
          </div>
        </div>
      )}

      {/* Grid */}
      {!hasAnyProjects && (
        <div className="mt-8">
          <EmptyState orgSlug={orgSlug} />
        </div>
      )}
      {hasAnyProjects && filtered.length === 0 && (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-border/50 border-dashed py-16">
          <p className="text-muted-foreground text-sm">
            No projects match your filters.
          </p>
          <button
            className="mt-2 text-primary text-sm hover:underline"
            onClick={() => {
              setStatusFilter("all");
              setSearch("");
            }}
            type="button"
          >
            Clear filters
          </button>
        </div>
      )}
      {hasAnyProjects && filtered.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <NewProjectCard orgSlug={orgSlug} />
          {filtered.map((project) => (
            <ProjectCard
              key={project._id}
              orgSlug={orgSlug}
              project={project}
            />
          ))}
        </div>
      )}
    </div>
  );
}
