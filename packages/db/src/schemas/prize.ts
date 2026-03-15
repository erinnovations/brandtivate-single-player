import { type InferSchemaType, model, models, Schema } from "mongoose";

const prizeSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ["physical", "virtual"],
      required: true,
    },
    image: { type: String },
    stock: { type: Number },
    stockUsed: { type: Number, default: 0 },
    couponCodes: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

prizeSchema.index({ projectId: 1, active: 1 });

export type PrizeType = InferSchemaType<typeof prizeSchema>;

export const Prize = models.Prize ?? model("Prize", prizeSchema);
