import { clerkAdapter } from "@brandtivate/auth/clerk";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getCachedGameList } from "../../../../../lib/cached-queries";
import { GamePickerClient } from "./game-picker-client";

export default async function NewProjectPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  await connection();
  const { orgSlug } = await params;
  const session = await clerkAdapter.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const orgs = await clerkAdapter.listUserOrgs(session.userId);
  const clerkOrg = orgs.find((o) => o.slug === orgSlug);

  if (!clerkOrg) {
    redirect("/");
  }

  const serializedGames = await getCachedGameList();

  return (
    <GamePickerClient
      games={serializedGames}
      orgId={clerkOrg.id}
      orgSlug={orgSlug}
    />
  );
}
