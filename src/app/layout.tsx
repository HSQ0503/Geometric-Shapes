import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const displayFont = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-display",
  display: "swap",
});

const bodyFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Impossible Forms — An Interactive Geometry Atlas",
  description:
    "Explore five mathematical shapes that bend intuition: the Möbius strip, Klein bottle, Gabriel's horn, Reuleaux triangle, and Koch snowflake.",
  keywords: [
    "geometry",
    "mathematics",
    "Möbius strip",
    "Klein bottle",
    "Gabriel's horn",
    "Reuleaux triangle",
    "Koch snowflake",
    "WebGL",
  ],
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#15130f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
