import type {
  ProjectAudio,
  ProjectContent,
  ProjectSettings,
  ProjectTheme,
} from "@brandtivate/shared-types/types";
import { type InferSchemaType, model, models, Schema } from "mongoose";

// ---------------------------------------------------------------------------
// Sub-schemas for previously-Mixed fields (match shared-types Zod schemas)
// ---------------------------------------------------------------------------

const segmentSubSchema = new Schema(
  {
    color: { type: String, required: true },
    label: { type: String, required: true },
    prizeId: { type: String },
    probability: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false }
);

const contentSubSchema = new Schema<ProjectContent>(
  {
    segments: { type: [segmentSubSchema], default: [] },
  },
  { _id: false }
);

const settingsSubSchema = new Schema<ProjectSettings>(
  {
    celebrationDuration: { type: Number, min: 0.5, max: 10, default: 3 },
    celebrationType: {
      type: String,
      enum: ["confetti", "glow", "bounce", "none"],
      default: "confetti",
    },
    queueTimeout: { type: Number, min: 10, max: 300, default: 60 },
    spinDuration: { type: Number, min: 1, max: 15, default: 4 },
  },
  { _id: false }
);

const themeSubSchema = new Schema<ProjectTheme>(
  {
    backgroundColor: { type: String, required: true },
    pointerStyle: {
      type: String,
      enum: ["arrow", "triangle", "diamond"],
      required: true,
    },
    segmentFontSize: { type: Number, min: 8, max: 48, required: true },
    wheelBorderColor: { type: String, required: true },
    wheelSize: { type: Number, min: 200, max: 1200, required: true },
  },
  { _id: false }
);

const audioSlotSubSchema = new Schema(
  {
    url: { type: String },
    volume: { type: Number, min: 0, max: 1, required: true },
  },
  { _id: false }
);

const audioSubSchema = new Schema<ProjectAudio>(
  {
    backgroundMusic: new Schema(
      {
        url: { type: String },
        volume: { type: Number, min: 0, max: 1, required: true },
        loop: { type: Boolean, required: true },
      },
      { _id: false }
    ),
    spinSound: audioSlotSubSchema,
    winSound: audioSlotSubSchema,
  },
  { _id: false }
);

// ---------------------------------------------------------------------------

const leadFieldSchema = new Schema(
  {
    key: {
      type: String,
      enum: ["name", "email", "phone", "company"],
      required: true,
    },
    enabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
  },
  { _id: false }
);

const projectSchema = new Schema(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    gameId: { type: String, required: true },
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ["draft", "active", "archived"],
      default: "draft",
    },
    mode: {
      type: String,
      enum: ["kiosk", "single-control", "byod", "on-demand"],
      required: true,
    },
    branding: {
      logo: { type: String },
      primaryColor: { type: String },
      secondaryColor: { type: String },
      backgroundColor: { type: String },
      backgroundImage: { type: String },
    },
    content: { type: contentSubSchema, default: () => ({}) },
    settings: { type: settingsSubSchema, default: () => ({}) },
    theme: { type: themeSubSchema, default: () => ({}) },
    audio: { type: audioSubSchema, default: () => ({}) },
    themePresetId: { type: String },
    locale: { type: String, default: "en" },
    leadCapture: {
      enabled: { type: Boolean, default: false },
      fields: { type: [leadFieldSchema], default: [] },
    },
    prizeLibrary: {
      type: [Schema.Types.ObjectId],
      ref: "Prize",
      default: [],
    },
  },
  { timestamps: true }
);

projectSchema.index({ orgId: 1, status: 1 });

export type ProjectType = InferSchemaType<typeof projectSchema>;

export const Project = models.Project ?? model("Project", projectSchema);
