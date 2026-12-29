import type { Metadata, Viewport } from "next";
import { SerwistProvider } from "@serwist/turbopack/react";
import UpdateBanner from "@/components/ui/UpdateBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blossom",
  description: "Learning that feels like play",
  applicationName: "Blossom",
  appleWebApp: { capable: true, title: "Blossom", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#bb0f55",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Off while developing, so changes always show. reloadOnOnline is off so coming back online
            never reloads the page in the middle of an activity. */}
        <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV === "development"} reloadOnOnline={false}>
          {children}
          <UpdateBanner />
        </SerwistProvider>
      </body>
    </html>
  );
}
