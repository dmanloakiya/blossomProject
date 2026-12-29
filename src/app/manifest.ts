import type { MetadataRoute } from "next";

// Built once as a file (out/manifest.webmanifest) by the static export.
export const dynamic = "force-static";

// Lets Blossom be installed to a phone's home screen or a computer, and opened like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Blossom",
    short_name: "Blossom",
    description: "Learning that feels like play",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#b3054f",
    theme_color: "#bb0f55",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
