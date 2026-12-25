import type { Metadata } from "next";
import { QuoteFormLoader } from "@/components/site/QuoteSection";
import { Container, PageHeader } from "@/components/site/Section";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "Request a Quote", description: "Send your opening size, temperature and city to get a quotation from Hicon.", path: "/quote" });

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ product?: string; industry?: string }> }) {
  const { product, industry } = await searchParams;
  return (
    <>
      <PageHeader title="Request a Quote" text="Tell us what you need. Fields marked * are required." crumbs={[{ label: "Request a Quote" }]} />
      <Container className="!max-w-3xl"><QuoteFormLoader productSlug={product} industrySlug={industry} /></Container>
    </>
  );
}
