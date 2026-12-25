import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutView, ABOUT_SECTIONS } from "@/components/site/AboutView";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const meta = ABOUT_SECTIONS[section];
  return meta ? pageMeta({ title: meta.title, description: meta.description, path: `/about/${section}` }) : { title: "Not found" };
}

export default async function AboutSectionPage({ params }: Props) {
  const { section } = await params;
  if (!ABOUT_SECTIONS[section] || section === "overview") notFound();
  return <AboutView section={section} />;
}
