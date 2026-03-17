export interface BrandingValues {
  backgroundColor?: string;
  backgroundImage?: string;
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export interface LeadCaptureField {
  enabled: boolean;
  key: string;
  required: boolean;
}

export interface LeadCaptureConfig {
  enabled: boolean;
  fields: LeadCaptureField[];
}

export interface SerializedProject {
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

export interface ActivationData {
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

export interface SerializedPrize {
  _id: string;
  active: boolean;
  couponCodes: string[];
  image?: string;
  name: string;
  stock?: number;
  stockUsed: number;
  type: "physical" | "virtual";
}

export type PersistStatus = "error" | "idle" | "saved" | "saving";
