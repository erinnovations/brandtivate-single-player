import { type InferSchemaType, model, models, Schema } from "mongoose";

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
    content: { type: Schema.Types.Mixed, default: {} },
    settings: { type: Schema.Types.Mixed, default: {} },
    theme: { type: Schema.Types.Mixed, default: {} },
    audio: { type: Schema.Types.Mixed, default: {} },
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
