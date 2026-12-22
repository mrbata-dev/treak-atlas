import type { NextConfig } from "next";
import { photoHost } from "./src/lib/photo-store";

const uploads = photoHost();

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Only our own photo store, so nobody else can resize images through us.
    remotePatterns: uploads
      ? [new URL(`https://${uploads}/destinations/**`)]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
