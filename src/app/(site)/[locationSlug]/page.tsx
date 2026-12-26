import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { MessageCircle } from "lucide-react";
import { LocationLinks } from "@/components/site/LocationLinks";
import { ProductGrid } from "@/components/site/ProductGrid";
import { Container, PageHeader, SectionHeading } from "@/components/site/Section";
import { WhyHicon } from "@/components/site/WhyHicon";
import { toCard } from "@/lib/card";
import { CITIES } from "@/lib/cities";
import { db } from "@/lib/db";
import { CATEGORY_COPY, locationPath, parseLocationSlug } from "@/lib/locations";
import { getCategoriesWithProducts, getProducts } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ locationSlug: string }> };

export const revalidate = 3600;
export const generateStaticParams = () =>
  Object.keys(CATEGORY_COPY).flatMap((category) => CITIES.map((city) => ({ locationSlug: `${category}-in-${city.slug}` })));

const load = cache(async (locationSlug: string) => {
  const match = parseLocationSlug(locationSlug);
  if (!match) return null;
  const category = await db.category.findFirst({ where: { slug: match.categorySlug, active: true } });
  return category && { category, city: match.city, copy: CATEGORY_COPY[match.categorySlug]! };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await load((await params).locationSlug);
  if (!page) return { title: "Page not found" };
  const { category, city, copy } = page;
  return pageMeta({
    title: `${copy.searchName} in ${city.name}`,
    description: `${copy.meta} in ${city.name} for ${city.focus}.`,
    path: locationPath(category.slug, city.slug),
  });
}

export default async function LocationPage({ params }: Props) {
  const page = await load((await params).locationSlug);
  if (!page) notFound();
  const { category, city, copy } = page;
  const [products, categories, settings] = await Promise.all([getProducts({ categoryId: category.id }), getCategoriesWithProducts(), getSettings()]);
  const title = `${copy.searchName} in ${city.name}`;
  const chat = whatsappLink(settings.whatsapp, `Hello Hicon, I would like a quotation for ${category.name} in ${city.name}.`);

  return (
    <>
      <PageHeader
        breadcrumbLd
        title={title}
        text={category.description}
        crumbs={[{ label: "Products", href: "/products" }, { label: category.name, href: `/products?category=${category.slug}` }, { label: title }]}
      />
      <Container className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-4 text-slate-700 lg:col-span-3">
          <p className="text-lg text-neutral-dark">{copy.intro(city)}</p>
          <p>{city.region}</p>
        </div>
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold">Specifying for {city.name} conditions</h2>
          <p className="mt-3 text-sm text-slate-600">{city.weather} {copy.climate[city.climate]}</p>
          <h3 className="mt-5 text-sm font-bold">What to send us</h3>
          <p className="mt-1 text-sm text-slate-600">{copy.enquiry}</p>
        </div>
      </Container>

      {products.length > 0 && (
        <section className="bg-white">
          <Container>
            <SectionHeading eyebrow="Product range" title={`${copy.searchName} we supply in ${city.name}`} />
            <ProductGrid products={products.map(toCard)} />
          </Container>
        </section>
      )}

      <Container>
        <SectionHeading eyebrow="Why choose Hicon" title="Why specify through Hicon" />
        <WhyHicon />
      </Container>

      <section className="bg-neutral-dark text-white">
        <Container className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Planning a project in {city.name}?</h2>
            <p className="mt-2 text-slate-300">Share your opening sizes and temperature, and we will reply with a specification and quotation.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/quote" className="btn-accent !px-6 !py-3">Request a Quote</Link>
            <a href={chat} target="_blank" rel="noopener noreferrer" className="btn border border-white/40 !px-6 !py-3 text-white hover:bg-white hover:text-primary">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
          </div>
        </Container>
      </section>

      <Container className="space-y-8">
        <LocationLinks
          title={`${copy.searchName} in other cities`}
          links={CITIES.filter((c) => c.slug !== city.slug).map((c) => ({ href: locationPath(category.slug, c.slug), label: c.name }))}
        />
        <LocationLinks
          title={`More from Hicon in ${city.name}`}
          links={categories
            .filter((c) => c.slug !== category.slug && Object.hasOwn(CATEGORY_COPY, c.slug))
            .map((c) => ({ href: locationPath(c.slug, city.slug), label: CATEGORY_COPY[c.slug]!.searchName }))}
        />
      </Container>
    </>
  );
}
