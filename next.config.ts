import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

const nextConfig: NextConfig = {
  // Build every page as a plain file in out/, which Cloudflare serves as static assets (see wrangler.jsonc).
  // Blossom needs no server: activities, words and sounds are all built into the pages.
  // cacheComponents and partialPrefetching are left off because static builds don't support them yet.
  output: "export",
  experimental: {
    agentUpgrade: "security", // set by the Next.js security upgrade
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

// withSerwist lets the service worker route (src/app/serwist) bundle the worker at build time.
export default withSerwist(nextConfig);
