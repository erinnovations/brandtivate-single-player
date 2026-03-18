"use cache";

import { Organization } from "@brandtivate/db/schemas/organization";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { cacheLife, cacheTag } from "next/cache";
import type { OrgAnalyticsData, ProjectAnalyticsData } from "./analytics";
import { fetchOrgAnalytics, fetchProjectAnalytics } from "./analytics";

import { ensureDb } from "./db";
import { gameRegistry } from "./game-registry";

// biome-ignore lint/suspicious/useAwait: use cache requires async functions
export async function getCachedGameList() {
  cacheLife("max");
  cacheTag("games");

  const games = gameRegistry.listGames();
  return games.map((game) => ({
    description: game.description,
    engine: game.engine,
    gallery: game.gallery,
    id: game.id,
    name: game.name,
    supportedModes: game.supportedModes,
    thumbnail: game.thumbnail,
    version: game.version,
  }));
}

export async function getCachedProjectsForOrg(orgDbId: string) {
  cacheLife("minutes");
  cacheTag("projects", `projects-${orgDbId}`);

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  const projects = await ProjectModel.find({ orgId: orgDbId })
    .sort({ updatedAt: -1 })
    .lean();

  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped docs
  return projects.map((p: any) => ({
    _id: String(p._id),
    createdAt: p.createdAt?.toISOString?.() ?? "",
    gameId: p.gameId ?? "",
    mode: p.mode ?? "kiosk",
    name: p.name ?? "",
    status: p.status ?? "draft",
    updatedAt: p.updatedAt?.toISOString?.() ?? "",
  }));
}

export async function getCachedOrgByClerkId(clerkOrgId: string) {
  cacheLife("hours");
  cacheTag("orgs", `org-${clerkOrgId}`);

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const org: any = await Org.findOne({ clerkOrgId }).lean();

  if (!org) {
    return null;
  }

  return {
    _id: String(org._id),
    clerkOrgId: org.clerkOrgId as string,
    name: org.name as string,
    slug: org.slug as string,
  };
}

// biome-ignore lint/suspicious/useAwait: use cache requires async functions
export async function getCachedOrgAnalytics(
  dbOrgId: string,
  from?: string,
  to?: string
): Promise<OrgAnalyticsData> {
  cacheLife("minutes");
  cacheTag("analytics", `analytics-org-${dbOrgId}`);

  return fetchOrgAnalytics(dbOrgId, {
    from: from ?? undefined,
    to: to ?? undefined,
  });
}

// biome-ignore lint/suspicious/useAwait: use cache requires async functions
export async function getCachedProjectAnalytics(
  projectId: string,
  from?: string,
  to?: string
): Promise<ProjectAnalyticsData> {
  cacheLife("minutes");
  cacheTag("analytics", `analytics-project-${projectId}`);

  return fetchProjectAnalytics(projectId, {
    from: from ?? undefined,
    to: to ?? undefined,
  });
}
