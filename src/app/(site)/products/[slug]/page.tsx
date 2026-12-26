import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FileDown } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductGallery } from "@/components/site/ProductGallery";
import { LocationLinks } from "@/components/site/LocationLinks";
import { ProductGrid } from "@/components/site/ProductGrid";
import { Container, PageHeader, SectionHeading } from "@/components/site/Section";
import { Markdown } from "@/components/ui/Markdown";
import { toCard } from "@/lib/card";
import { compareLinks } from "@/lib/comparisons";
import { db } from "@/lib/db";
import { buildProductFaqs } from "@/lib/product-faq";
import { getProducts } from "@/lib/queries";
import { faqPageSchema, productSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
// Nothing is prerendered at build; each page is cached on its first visit.
export const generateStaticParams = () => [];

const load = cache((slug: string) =>
  db.product.findFirst({
    where: { slug, active: true, category: { active: true } },
    include: {
      category: true,
      specs: { orderBy: { order: "asc" } },
      images: { orderBy: { order: "asc" } },
      files: { orderBy: { order: "asc" } },
      industries: { where: { active: true } },
    },
  }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await load((await params).slug);
  if (!product) return { title: "Product not found" };
  return pageMeta({
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.summary,
    path: `/products/${product.slug}`,
    image: product.images[0]?.url,
  });
}

const FILE_LABEL = { DATASHEET: "Datasheet", BROCHURE: "Brochure", CAD: "CAD drawing" } as const;

export default async function ProductPage({ params }: Props) {
  const product = await load((await params).slug);
  if (!product) notFound();

  const specs = [
    ["Temperature range", product.tempRange],
    ["Thickness", product.thickness],
    ["Insulation core", product.insulationCore],
    ["Door operation", product.operation],
    ["Material / finish", product.finish],
    ...product.specs.map((s) => [s.label, s.value]),
  ].filter(([, value]) => value);

  let related = await getProducts({ categoryId: product.categoryId, id: { not: product.id } }, 3);
  if (related.length < 3) {
    const more = await getProducts(
      { id: { notIn: [product.id, ...related.map((r) => r.id)] }, industries: { some: { id: { in: product.industries.map((i) => i.id) } } } },
      3 - related.length,
    );
    related = [...related, ...more];
  }
  const quoteHref = `/quote?product=${product.slug}`;
  const faqs = buildProductFaqs(product, product.category);
  const comparisons = compareLinks(product.category.slug);

  return (
    <>
      <JsonLd data={productSchema(product)} />
      {faqs.length > 0 && <JsonLd data={faqPageSchema(faqs)} />}
      <PageHeader
        breadcrumbLd
        title={product.name}
        text={product.summary}
        crumbs={[{ label: "Products", href: "/products" }, { label: product.category.name, href: `/products?category=${product.category.slug}` }, { label: product.name }]}
      />
      <Container className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />
        <div>
          {product.badge && <p className="mb-4 inline-block rounded-full bg-accent/10 px-4 py-1 text-sm font-bold text-accent">{product.badge}</p>}
          <h2 className="font-display text-2xl font-bold">Quick specifications</h2>
          <div className="card mt-3 overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {specs.map(([label, value], i) => (
                  <tr key={`${label}-${i}`} className="border-b border-slate-100 last:border-0 even:bg-background">
                    <th scope="row" className="w-2/5 px-4 py-2.5 text-left font-semibold text-slate-600">{label}</th>
                    <td className="px-4 py-2.5">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500">Values are indicative. Final specification is confirmed against your site conditions.</p>

          {product.files.length > 0 && (
            <div className="mt-6">
              <h2 className="font-display text-2xl font-bold">Downloads</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {product.files.map((file) => (
                  <li key={file.id}>
                    <a href={file.url} target="_blank" rel="noopener" className="card card-hover flex items-center gap-3 p-3 text-sm">
                      <FileDown className="h-5 w-5 shrink-0 text-accent" />
                      <span><span className="block font-semibold">{file.label || FILE_LABEL[file.type]}</span><span className="text-xs text-slate-500">{FILE_LABEL[file.type]}</span></span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="sticky bottom-3 z-20 mt-6">
            <Link href={quoteHref} className="btn-accent w-full !py-3 !pr-5 shadow-lg">Get Quote for This Product</Link>
          </div>
        </div>
      </Container>

      <section className="bg-white">
        <Container>
          <Markdown>{product.description}</Markdown>
          {product.industries.length > 0 && (
            <p className="mt-6 text-sm">
              <span className="font-semibold">Used in: </span>
              {product.industries.map((i) => (
                <Link key={i.id} href={`/industries/${i.slug}`} className="mr-2 inline-block rounded-full border border-slate-300 px-3 py-1 hover:border-primary hover:text-primary">{i.name}</Link>
              ))}
            </p>
          )}
          {faqs.length > 0 && (
            <div className="mt-10 max-w-3xl">
              <h2 className="font-display text-2xl font-bold">Frequently asked questions</h2>
              <dl className="mt-3 divide-y divide-slate-100">
                {faqs.map((f) => (
                  <div key={f.question} className="py-3">
                    <dt className="font-semibold">{f.question}</dt>
                    <dd className="mt-1 text-sm text-slate-600">{f.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {comparisons.length > 0 && (
            <div className="mt-10">
              <LocationLinks title="Compare options" links={comparisons} />
            </div>
          )}
        </Container>
      </section>

      {related.length > 0 && (
        <Container>
          <SectionHeading eyebrow="Also consider" title="Related products" />
          <ProductGrid products={related.map(toCard)} />
        </Container>
      )}
    </>
  );
}
