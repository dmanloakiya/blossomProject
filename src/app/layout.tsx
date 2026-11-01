import type { Metadata } from "next";
import "./globals.css";
import "@/services";
import ReactionLayer from "@/components/ui/ReactionLayer";

export const metadata: Metadata = {
  title: "Blossom",
  description: "Learning that feels like play",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-green-50 text-gray-900">
        {children}
        <ReactionLayer />
      </body>
    </html>
  );
}