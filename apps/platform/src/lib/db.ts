import { connectDb } from "@brandtivate/db/connection";

export async function ensureDb() {
  await connectDb();
}
