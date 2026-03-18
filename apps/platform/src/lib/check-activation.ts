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
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const activation: any = await ActivationModel.findOne({
    projectId,
    status: "active",
  }).lean();

  return !activation || new Date(activation.expiresAt) < new Date();
}
