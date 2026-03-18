import { Activation } from "@brandtivate/db/schemas/activation";
import type { Model } from "mongoose";

/**
 * Returns true if the project is in draft mode (no active, non-expired activation).
 */
export async function checkActivationStatus(
  projectId: string,
): Promise<boolean> {
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;
  const activation = await ActivationModel.findOne({
    projectId,
    status: "active",
  })
    .select("expiresAt")
    .lean<{ expiresAt: Date } | null>();

  return !activation || activation.expiresAt.getTime() < Date.now();
}
