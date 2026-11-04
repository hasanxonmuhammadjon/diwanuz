import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PGlite loads a WASM Postgres from its own package files at runtime.
  serverExternalPackages: ["@electric-sql/pglite"],
  // "Xizmatlar" became "Loyihalar"; old links keep working.
  async redirects() {
    return [{ source: "/xizmatlar", destination: "/loyihalar", permanent: true }];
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
