import { type InferSchemaType, model, models, Schema } from "mongoose";

const playerSessionSchema = new Schema(
  {
    activationId: {
      type: Schema.Types.ObjectId,
      ref: "Activation",
      required: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    leadData: {
      name: { type: String },
      email: { type: String },
      phone: { type: String },
      company: { type: String },
    },
    playedAt: { type: Date, default: Date.now },
    outcome: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

playerSessionSchema.index({ activationId: 1 });
playerSessionSchema.index({ projectId: 1, playedAt: -1 });

export type PlayerSessionType = InferSchemaType<typeof playerSessionSchema>;

export const PlayerSession =
  models.PlayerSession ?? model("PlayerSession", playerSessionSchema);
