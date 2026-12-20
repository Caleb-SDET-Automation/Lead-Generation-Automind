import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Skill markdown + context must ship with serverless functions on Vercel.
  outputFileTracingIncludes: {
    "/**": ["./skills/**/*", "./context/**/*", "./docs/**/*"],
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
