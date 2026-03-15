import { type InferSchemaType, model, models, Schema } from "mongoose";

const gameSessionSchema = new Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    activationId: {
      type: Schema.Types.ObjectId,
      ref: "Activation",
    },
    gameId: { type: String, required: true },
    state: { type: Schema.Types.Mixed, required: true },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

gameSessionSchema.index({ projectId: 1 });
gameSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type GameSessionType = InferSchemaType<typeof gameSessionSchema>;

export const GameSession =
  models.GameSession ?? model("GameSession", gameSessionSchema);
