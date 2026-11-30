import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { brand } from "@/lib/brand";
import { config } from "@/lib/config";
import "./globals.css";

const body = Inter({ variable: "--font-body", subsets: ["latin"] });
const display = Outfit({ variable: "--font-display-face", weight: ["500", "600", "700", "800"], subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: `${brand.name} | ${brand.tagline}`, template: `%s | ${brand.name}` },
  description: `Book a friendly, licensed electrician online in 2 minutes. Same-day guarantee, upfront call-out fee, and a text when your tradie is on the way.`,
  openGraph: { siteName: brand.name, locale: "en_AU", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU">
      <body className={`${body.variable} ${display.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
