/// <reference lib="webworker" />
// The service worker: runs in the background of the browser, saves Blossom on the device and serves it from there.
// Built by src/app/serwist/[path]/route.ts.

import { defaultCache } from "@serwist/turbopack/worker";
import { NetworkFirst, type PrecacheEntry, type RuntimeCaching, type SerwistGlobalConfig, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    // Filled in when the worker is built: every page and file to save.
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

// Opening an activity from a card fetches a small data file for that page (a .txt file in out/). Those files are
// listed by scripts/precache-data.mjs after the build, which writes the list in place of this text. Saving them
// means a card opens straight from the device, however slow or broken the connection is.
const DATA_FILES: unknown = "__BLOSSOM_DATA_FILES__";
const dataFiles = Array.isArray(DATA_FILES) ? (DATA_FILES as PrecacheEntry[]) : [];

// Anything not saved still tries the internet first, but gives up after 3 seconds and uses the copy on the device.
// Without a limit, a connection that hangs (weak Wi-Fi, a network waiting for a login) can hold a click for minutes.
const NETWORK_TIMEOUT_SECONDS = 3;
const withTimeouts: RuntimeCaching[] = defaultCache.map((rule) =>
  rule.handler instanceof NetworkFirst
    ? { ...rule, handler: new NetworkFirst({ cacheName: rule.handler.cacheName, plugins: rule.handler.plugins, networkTimeoutSeconds: NETWORK_TIMEOUT_SECONDS }) }
    : rule,
);

// Before Next loads a page ahead of time, it checks the page with a HEAD request (headers only). Saved files only
// answer ordinary GET requests, so offline every check went to the internet and failed with an error in the console.
// Saved pages answer the check themselves; anything else asks the internet, with the same time limit.
const headCheck: RuntimeCaching = {
  method: "HEAD",
  matcher: ({ sameOrigin }) => sameOrigin,
  handler: async ({ request, url }) => {
    const saved = await serwist.matchPrecache(url.pathname);
    if (saved) return new Response(null, { status: saved.status, headers: saved.headers });
    const giveUp = new Promise<Response>((resolve) => setTimeout(() => resolve(new Response(null, { status: 504 })), NETWORK_TIMEOUT_SECONDS * 1000));
    return Promise.race([fetch(request).catch(() => new Response(null, { status: 504 })), giveUp]);
  },
};
const runtimeCaching = [headCheck, ...withTimeouts];

const serwist = new Serwist({
  precacheEntries: [...(self.__SW_MANIFEST ?? []), ...dataFiles],
  precacheOptions: {
    // The data files are asked for with a code on the end ("?_rsc=…") that changes every time; it isn't part of the file.
    ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^_rsc$/],
    cleanupOutdatedCaches: true,
  },
  // A new version waits until the grown-up taps "Update" (see UpdateBanner), so it never swaps
  // the app out from under a child in the middle of an activity.
  skipWaiting: false,
  clientsClaim: true,
  // Every page is saved and served from the device, so there's no need to also ask the internet for it.
  navigationPreload: false,
  runtimeCaching,
  fallbacks: {
    entries: [{ url: "/~offline", matcher: ({ request }) => request.destination === "document" }],
  },
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") void self.skipWaiting();
});

serwist.addEventListeners();
