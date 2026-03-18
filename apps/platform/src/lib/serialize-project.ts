import type {
  Branding,
  LeadField,
  Mode,
} from "@brandtivate/shared-types/types";

/**
 * Serialized project data from a raw Mongoose document.
 * All fields that any play page might need are included here.
 */
export interface SerializedProject {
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

/**
 * Converts a raw Mongoose project document into a plain serializable object.
 *
 * @param project - A lean Mongoose document for a project
 * @param isDraft - Whether the project is in draft / inactive state
 */
export function serializeProject(
  // biome-ignore lint/suspicious/noExplicitAny: accepts raw Mongoose lean() doc
  project: any,
  isDraft: boolean
): SerializedProject {
  return {
    audio: (project.audio as Record<string, unknown>) ?? {},
    branding: (project.branding as Branding) ?? {},
    content: (project.content as Record<string, unknown>) ?? {},
    gameId: project.gameId as string,
    isDraft,
    leadCapture: {
      enabled: project.leadCapture?.enabled ?? false,
      fields: (project.leadCapture?.fields as LeadField[]) ?? [],
    },
    locale: (project.locale as string) ?? "en",
    mode: project.mode as Mode,
    name: project.name as string,
    projectId: String(project._id),
    settings: (project.settings as Record<string, unknown>) ?? {},
    theme: (project.theme as Record<string, unknown>) ?? {},
  };
}
