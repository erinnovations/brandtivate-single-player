import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import { NextResponse } from "next/server";

import { ensureDb } from "../../../lib/db";

export async function POST(request: Request) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    name: string;
    slug: string;
  };

  if (!(body.name && body.slug)) {
    return NextResponse.json(
      { error: "Name and slug are required" },
      { status: 400 }
    );
  }

  let clerkOrg;
  try {
    clerkOrg = await clerkAdapter.createOrg({
      name: body.name,
      slug: body.slug,
      createdBy: session.userId,
    });
  } catch (err: unknown) {
    const clerkErr = err as { status?: number; errors?: unknown[] };
    console.error("Clerk createOrg failed:", JSON.stringify(clerkErr.errors));
    return NextResponse.json(
      { error: "Failed to create organization in Clerk" },
      { status: clerkErr.status ?? 500 }
    );
  }

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  await Org.create({
    clerkOrgId: clerkOrg.id,
    name: clerkOrg.name,
    slug: clerkOrg.slug,
  });

  return NextResponse.json(clerkOrg, { status: 201 });
}
