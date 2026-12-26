import Link from "next/link";
import { LocationLinks } from "@/components/site/LocationLinks";
import { ProductGrid } from "@/components/site/ProductGrid";
import { Container, PageHeader } from "@/components/site/Section";
import { toCard } from "@/lib/card";
import { CITIES } from "@/lib/cities";
import { compareLinks } from "@/lib/comparisons";
import { CATEGORY_COPY, locationPath } from "@/lib/locations";
import { getCategoriesWithProducts, getIndustries, getProducts } from "@/lib/queries";
import { cn } from "@/lib/utils";

export async function ProductsListing({ category, industry }: { category?: string; industry?: string }) {
  const [categories, industries] = await Promise.all([getCategoriesWithProducts(), getIndustries()]);
  const activeCategory = categories.find((c) => c.slug === category);
  const activeIndustry = industries.find((i) => i.slug === industry);
  const products = await getProducts({
    ...(activeCategory ? { categoryId: activeCategory.id } : {}),
    ...(activeIndustry ? { industries: { some: { id: activeIndustry.id } } } : {}),
  });

  const href = (c?: string, i?: string) => {
    const q = new URLSearchParams();
    if (c) q.set("category", c);
    if (i) q.set("industry", i);
    return q.size ? `/products?${q}` : "/products";
  };
  const chip = (on: boolean) =>
    cn("rounded-full border px-3 py-1.5 text-sm font-semibold transition", on ? "border-primary bg-primary text-white" : "border-slate-300 bg-white hover:border-primary hover:text-primary");

  // A category view links all its cities. The unfiltered page shows three per
  // category, rotating so every city appears; city pages cross-link the rest.
  const locationLinks = categories
    .filter((c) => Object.hasOwn(CATEGORY_COPY, c.slug) && (!activeCategory || c === activeCategory))
    .flatMap((c, i) =>
      (activeCategory ? CITIES : [0, 1, 2].map((n) => CITIES[(i * 3 + n) % CITIES.length]!)).map((city) => ({
        href: locationPath(c.slug, city.slug),
        label: `${CATEGORY_COPY[c.slug]!.searchName} in ${city.name}`,
      })),
    );

  const comparisons = compareLinks(activeCategory?.slug);

  return (
    <>
      <PageHeader
        breadcrumbLd
        title={activeCategory?.name ?? (activeIndustry ? `Products for ${activeIndustry.name}` : "Products")}
        text={activeCategory?.description ?? activeIndustry?.summary ?? "Insulated envelope, door and loading-bay products, made to your opening size."}
        crumbs={[{ label: "Products" }]}
      />
      <Container>
        <div className="mb-3 flex flex-wrap gap-2" aria-label="Filter by category">
          <Link href={href(undefined, activeIndustry?.slug)} className={chip(!activeCategory)}>All categories</Link>
          {categories.map((c) => <Link key={c.id} href={href(c.slug, activeIndustry?.slug)} className={chip(c === activeCategory)}>{c.name}</Link>)}
        </div>
        <div className="mb-8 flex flex-wrap gap-2" aria-label="Filter by industry">
          <Link href={href(activeCategory?.slug)} className={chip(!activeIndustry)}>All industries</Link>
          {industries.map((i) => <Link key={i.id} href={href(activeCategory?.slug, i.slug)} className={chip(i === activeIndustry)}>{i.name}</Link>)}
        </div>
        {products.length ? (
          <ProductGrid key={`${category}-${industry}`} products={products.map(toCard)} eager={3} />
        ) : (
          <p className="card p-8 text-center text-slate-600">No products match these filters. <Link href="/products" className="font-semibold text-primary underline">Clear filters</Link></p>
        )}
        {comparisons.length > 0 && (
          <div className="mt-12 border-t border-slate-200 pt-8">
            <LocationLinks title="Compare options" links={comparisons} />
          </div>
        )}
        {locationLinks.length > 0 && (
          <div className="mt-12 border-t border-slate-200 pt-8">
            <LocationLinks title="Popular locations" links={locationLinks} />
          </div>
        )}
      </Container>
    </>
  );
}
