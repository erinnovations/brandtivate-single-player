import { NextResponse } from "next/server";

import { gameRegistry } from "../../../lib/game-registry";

export function GET() {
  const games = gameRegistry.listGames();

  const serialized = games.map((game) => ({
    description: game.description,
    engine: game.engine,
    gallery: game.gallery,
    id: game.id,
    name: game.name,
    supportedModes: game.supportedModes,
    thumbnail: game.thumbnail,
    version: game.version,
  }));

  return NextResponse.json(serialized);
}
