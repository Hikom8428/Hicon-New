import type { Metadata } from "next";
import { AboutNav } from "@/components/site/AboutView";
import { DownloadList } from "@/components/site/DownloadList";
import { Container, PageHeader } from "@/components/site/Section";
import { db } from "@/lib/db";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "Certifications", description: "Quality certifications held by Hicon Engineering Company.", path: "/about/certifications" });

export default async function CertificationsPage() {
  const items = await db.download.findMany({ where: { active: true, kind: "CERTIFICATE" }, orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader title="Certifications" crumbs={[{ label: "About Us", href: "/about" }, { label: "Certifications" }]} />
      <Container className="grid items-start gap-10 lg:grid-cols-[220px_1fr]">
        <AboutNav current="/about/certifications" />
        <DownloadList items={items} />
      </Container>
    </>
  );
}
