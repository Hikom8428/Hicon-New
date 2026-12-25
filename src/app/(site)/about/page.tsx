import type { Metadata } from "next";
import { AboutView, ABOUT_SECTIONS } from "@/components/site/AboutView";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "About Hicon", description: ABOUT_SECTIONS.overview!.description, path: "/about" });

export default function AboutPage() {
  return <AboutView section="overview" />;
}
