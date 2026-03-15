import { clerkAdapter } from "@brandtivate/auth/clerk";
import { redirect } from "next/navigation";

import { gameRegistry } from "../../../../../lib/game-registry";
import { GamePickerClient } from "./game-picker-client";

export default async function NewProjectPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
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

  const games = gameRegistry.listGames();

  const serializedGames = games.map((game) => ({
    description: game.description,
    engine: game.engine,
    gallery: game.gallery,
    id: game.id,
    name: game.name,
    supportedModes: game.supportedModes,
    thumbnail: game.thumbnail,
    version: game.version,
  }));

  return (
    <GamePickerClient
      games={serializedGames}
      orgId={clerkOrg.id}
      orgSlug={orgSlug}
    />
  );
}
