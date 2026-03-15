import { type InferSchemaType, model, models, Schema } from "mongoose";

const organizationSchema = new Schema(
  {
    clerkOrgId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    branding: {
      logo: { type: String },
      primaryColor: { type: String },
      secondaryColor: { type: String },
      backgroundColor: { type: String },
      backgroundImage: { type: String },
    },
    creditBalance: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type OrganizationType = InferSchemaType<typeof organizationSchema>;

export const Organization =
  models.Organization ?? model("Organization", organizationSchema);
