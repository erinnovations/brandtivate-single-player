import { resolve } from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  transpilePackages: [
    "@brandtivate/ui",
    "@brandtivate/auth",
    "@brandtivate/credits",
    "@brandtivate/db",
    "@brandtivate/game-registry",
    "@brandtivate/schema-renderer",
    "@brandtivate/shared-types",
  ],
  turbopack: {
    root: resolve(import.meta.dirname, "../.."),
  },
};

export default nextConfig;
