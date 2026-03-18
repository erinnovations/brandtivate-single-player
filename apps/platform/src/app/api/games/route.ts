import { NextResponse } from "next/server";

import { getCachedGameList } from "../../../lib/cached-queries";

export async function GET() {
  const serialized = await getCachedGameList();
  return NextResponse.json(serialized);
}
