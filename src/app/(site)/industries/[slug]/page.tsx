import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ProductGrid } from "@/components/site/ProductGrid";
import { Container, PageHeader, SectionHeading } from "@/components/site/Section";
import { Markdown } from "@/components/ui/Markdown";
import { SmartImage } from "@/components/ui/SmartImage";
import { toCard } from "@/lib/card";
import { db } from "@/lib/db";
import { getProducts } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
// Nothing is prerendered at build; each page is cached on its first visit.
export const generateStaticParams = () => [];
const load = cache((slug: string) => db.industry.findFirst({ where: { slug, active: true } }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const industry = await load((await params).slug);
  if (!industry) return { title: "Industry not found" };
  return pageMeta({ title: industry.name, description: industry.summary, path: `/industries/${industry.slug}`, image: industry.image });
}

export default async function IndustryPage({ params }: Props) {
  const industry = await load((await params).slug);
  if (!industry) notFound();
  const products = await getProducts({ industries: { some: { id: industry.id } } });
  return (
    <>
      <PageHeader breadcrumbLd title={industry.name} text={industry.summary} crumbs={[{ label: "Industries", href: "/industries" }, { label: industry.name }]} />
      <Container className="grid items-start gap-10 lg:grid-cols-2">
        <Markdown>{industry.description}</Markdown>
        <div>
          {industry.image && <div className="relative aspect-[4/3] overflow-hidden rounded-xl"><SmartImage src={industry.image} alt={industry.name} priority sizes="(min-width: 1280px) 604px, (min-width: 1024px) 50vw, 100vw" /></div>}
          <Link href={`/quote?industry=${industry.slug}`} className="btn-accent mt-5 w-full">Discuss your requirement</Link>
        </div>
      </Container>
      {products.length > 0 && (
        <section className="bg-white">
          <Container>
            <SectionHeading eyebrow="Recommended products" title={`Typically specified for ${industry.name}`} />
            <ProductGrid products={products.map(toCard)} />
          </Container>
        </section>
      )}
    </>
  );
}
