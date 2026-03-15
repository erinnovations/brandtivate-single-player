import { type InferSchemaType, model, models, Schema } from "mongoose";

const activationSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    startsAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    baseFeeCredits: { type: Number, required: true },
    includedPlays: { type: Number, required: true },
    playCount: { type: Number, default: 0 },
    overageEnabled: { type: Boolean, default: false },
    autoRenewEnabled: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
    },
  },
  { timestamps: true }
);

activationSchema.index({ projectId: 1, status: 1 });

export type ActivationType = InferSchemaType<typeof activationSchema>;

export const Activation =
  models.Activation ?? model("Activation", activationSchema);
