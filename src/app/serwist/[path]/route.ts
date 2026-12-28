// Builds the service worker (src/app/sw.ts) and serves it at /serwist/sw.js.
// The worker saves every page and file on the device, so Blossom works with no connection.

import { createSerwistRoute } from "@serwist/turbopack";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { gameActivities } from "@/content/activities";

// A fingerprint of the source code. When anything changes, the pages get a new revision and devices
// download them again; when nothing has changed, they keep what they have.
function sourceRevision(): string {
  const hash = crypto.createHash("sha256");
  const add = (file: string) => hash.update(file).update(fs.readFileSync(file));
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else add(full);
    }
  };
  walk(path.join(process.cwd(), "src"));
  add(path.join(process.cwd(), "package-lock.json"));
  return hash.digest("hex").slice(0, 16);
}

const revision = sourceRevision();
const pages = ["/", "/~offline", ...Object.keys(gameActivities).map((id) => `/activity/${id}`)];

// Cache Components doesn't allow the `dynamic` and `revalidate` exports Serwist also returns, so only these two are
// exported. The route still builds as static files, because the worker's names come from generateStaticParams.
export const { generateStaticParams, GET } = createSerwistRoute({
  swSrc: "src/app/sw.ts",
  useNativeEsbuild: true,
  additionalPrecacheEntries: pages.map((url) => ({ url, revision })),
});
