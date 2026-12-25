import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/site/Section";
import { Markdown } from "@/components/ui/Markdown";
import { Reveal } from "@/components/ui/Reveal";
import { db } from "@/lib/db";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "Services", description: "Design support, installation, commissioning, maintenance and spares for insulated doors and panels.", path: "/services" });

export default async function ServicesPage() {
  const services = await db.service.findMany({ where: { active: true }, orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader title="Services" text="Support from the first site drawing to the spare gasket years later." crumbs={[{ label: "Services" }]} />
      <Container className="grid gap-6 md:grid-cols-2">
        {services.map((s) => (
          <Reveal key={s.id}>
            <article id={s.slug} className="card h-full p-6">
              <h2 className="font-display text-2xl font-semibold">{s.title}</h2>
              <p className="mt-1 text-slate-600">{s.summary}</p>
              <Markdown className="prose-sm mt-4">{s.description}</Markdown>
            </article>
          </Reveal>
        ))}
      </Container>
      <div className="pb-14 text-center"><Link href="/quote" className="btn-accent">Request a site discussion</Link></div>
    </>
  );
}
