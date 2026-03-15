import { type InferSchemaType, model, models, Schema } from "mongoose";

const userSchema = new Schema(
  {
    externalId: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    name: { type: String },
  },
  { timestamps: true }
);

export type UserType = InferSchemaType<typeof userSchema>;

export const User = models.User ?? model("User", userSchema);

const orgMembershipSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    orgId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    role: {
      type: String,
      enum: ["admin", "creator", "operator"],
      required: true,
    },
  },
  { timestamps: true }
);

orgMembershipSchema.index({ userId: 1, orgId: 1 }, { unique: true });

export type OrgMembershipType = InferSchemaType<typeof orgMembershipSchema>;

export const OrgMembership =
  models.OrgMembership ?? model("OrgMembership", orgMembershipSchema);
