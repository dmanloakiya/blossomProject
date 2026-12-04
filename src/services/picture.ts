// src/services/picture.ts

import type { PictureService } from "@/types";

interface RequiredImage {
  path: string;
  label?: string;
  missing: boolean;
}

const requiredImages = new Map<string, RequiredImage>();

// Simple SVG placeholder (data URL) – soft green with a picture icon
const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#E8F5E9"/>
    <rect x="20" y="20" width="360" height="260" rx="16" fill="#C8E6C9" stroke="#81C784" stroke-width="4"/>
    <text x="200" y="145" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#2E7D32">
      Picture coming soon
    </text>
    <text x="200" y="175" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#558B2F">
      (missing image)
    </text>
  </svg>
`);

export const pictureService: PictureService = {
  name: "picture",

  init() {
    console.log("[Blossom] PictureEngine ready");
  },

  require(path: string, label?: string) {
    const existing = requiredImages.get(path);
    if (existing) {
      if (label && !existing.label) existing.label = label;
      return;
    }

    requiredImages.set(path, {
      path,
      label,
      missing: true, // we assume missing until we can check real files later
    });
  },

  getSrc(_path: string): string {
    // For now we always return the placeholder.
    // Later this will check if the real file exists.
    return PLACEHOLDER;
  },

  getMissing() {
    return Array.from(requiredImages.values())
      .filter((img) => img.missing)
      .map(({ path, label }) => ({ path, label }));
  },

  isMissing(path: string) {
    return requiredImages.get(path)?.missing ?? true;
  },
};
