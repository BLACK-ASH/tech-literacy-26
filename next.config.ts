import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workaround for Next 16.4 Turbopack dev-cache HMR reload loop after restart.
  experimental: {
    turbopackFileSystemCacheForDev: false,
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
