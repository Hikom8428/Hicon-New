import type { Metadata } from "next";
import { DownloadList } from "@/components/site/DownloadList";
import { Container, PageHeader, SectionHeading } from "@/components/site/Section";
import { db } from "@/lib/db";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "Downloads", description: "Hicon master catalogue, certifications and technical datasheets.", path: "/downloads" });

export default async function DownloadsPage() {
  const items = await db.download.findMany({ where: { active: true }, orderBy: { order: "asc" } });
  const groups = [["CATALOGUE", "Catalogues"], ["CERTIFICATE", "Certifications"], ["TECHNICAL", "Technical documents"]] as const;
  return (
    <>
      <PageHeader title="Downloads" text="Catalogue, certifications and technical documents." crumbs={[{ label: "Downloads" }]} />
      {groups.map(([kind, label]) => {
        const list = items.filter((i) => i.kind === kind);
        return list.length ? (
          <Container key={kind} className="!pb-0 last:!pb-14">
            <SectionHeading eyebrow="Library" title={label} />
            <DownloadList items={list} />
          </Container>
        ) : null;
      })}
      <div className="h-14" />
    </>
  );
}
