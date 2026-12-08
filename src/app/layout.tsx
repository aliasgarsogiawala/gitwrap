import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Anybody } from "next/font/google";

import { Providers } from "@/components/providers";
import { siteUrl } from "@/lib/share/urls";
import "./globals.css";

const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default: "GitHub Wrapped 2026",
    template: "%s · GitHub Wrapped 2026",
  },
  description:
    "Replay any developer's public 2026 on GitHub: streaks, busiest days, languages and a card to share.",
  openGraph: {
    title: "GitHub Wrapped 2026",
    description: "You pushed. We counted. Replay your public 2026 on GitHub.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#1f2bff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anybody.variable} antialiased`}>
      <body>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
