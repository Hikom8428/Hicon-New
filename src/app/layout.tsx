import type { Metadata, Viewport } from "next";
import { Barlow, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { DEFAULT_OG_IMAGE, SITE_NAME, siteUrl } from "@/lib/seo";
import { getSettings, themeCss } from "@/lib/settings";
import "./globals.css";

const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Barlow({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });

// Upper bound on staleness for anything cached. CMS saves call revalidatePath, so
// edits normally show at once; pages that must stay per-request set `force-dynamic`.
export const revalidate = 3600;

export const viewport: Viewport = { themeColor: "#0B3C6B" };
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${SITE_NAME} — Insulated Doors, Panels & Docking Solutions`, template: `%s | ${SITE_NAME}` },
  description: "Insulated doors, PUF and Rockwool panels, clean room and OT doors, docking equipment and reefer bodies from Hicon Engineering, Greater Noida.",
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_IN", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE] },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>
        {/* Theme colours are validated as #RRGGBB before they reach this tag. */}
        <style dangerouslySetInnerHTML={{ __html: themeCss(settings) }} />
        {children}
      </body>
    </html>
  );
}
