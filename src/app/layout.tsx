import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blossom",
  description: "Learning that feels like play",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
