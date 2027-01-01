// Runs after `next build`. Adds every page data file (out/**/*.txt) to the service worker's list of files to save,
// so opening a page from a card never waits for the internet. See DATA_FILES in src/app/sw.ts.
//
// The list can't be made while the worker is built, because Next writes these files later in the build.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const out = path.resolve("out");
const worker = path.join(out, "serwist", "sw.js");
const marker = '"__BLOSSOM_DATA_FILES__"';

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".txt") && !full.includes(`${path.sep}_not-found`)) files.push(full);
  }
};
walk(out);

const entries = files.sort().map((file) => ({
  url: "/" + path.relative(out, file).split(path.sep).join("/"),
  revision: crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 16),
}));

const code = fs.readFileSync(worker, "utf8");
const found = code.split(marker).length - 1;
if (found !== 1) throw new Error(`precache-data: expected ${marker} once in ${worker}, found it ${found} times.`);
fs.writeFileSync(worker, code.replace(marker, JSON.stringify(entries)));
console.log(`precache-data: the service worker now saves ${entries.length} page data files.`);
