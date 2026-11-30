import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { brand } from "@/lib/brand";
import { config } from "@/lib/config";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: `${brand.name} | Same-day electricians in ${brand.city}`, template: `%s | ${brand.name}` },
  description: `Book a licensed ${brand.city} electrician online in 2 minutes. Same-day guarantee, upfront call-out fee, and texts when your tradie is on the way.`,
  openGraph: { siteName: brand.name, locale: "en_AU", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU">
      <body className={`${jakarta.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
