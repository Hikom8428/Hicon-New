import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { LocationLinks } from "@/components/site/LocationLinks";
import { Container, PageHeader } from "@/components/site/Section";
import { compareLinks, comparePath, COMPARISONS } from "@/lib/comparisons";
import { breadcrumbSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

// Unknown slugs 404 via notFound(). `dynamicParams = false` would make these pages 404 after any CMS save revalidates them.
export const generateStaticParams = () => COMPARISONS.map((c) => ({ slug: c.slug }));

const find = (slug: string) => COMPARISONS.find((c) => c.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = find((await params).slug);
  if (!page) return { title: "Page not found" };
  return pageMeta({ title: page.title, description: page.metaDescription, path: comparePath(page.slug) });
}

export default async function ComparePage({ params }: Props) {
  const page = find((await params).slug);
  if (!page) notFound();
  const others = compareLinks().filter((l) => l.href !== comparePath(page.slug));

  return (
    <>
      {/* "Compare" has no page of its own, so it is left out of the structured trail. */}
      <JsonLd data={breadcrumbSchema([{ label: page.title }])} />
      <PageHeader title={page.title} text={page.metaDescription} crumbs={[{ label: "Compare" }, { label: page.title }]} />
      <Container className="!max-w-4xl">
        <p className="text-lg text-neutral-dark">{page.intro}</p>
        <div className="card mt-8 overflow-x-auto">
          <table className="w-full break-words text-xs sm:min-w-[36rem] sm:text-sm">
            <thead className="bg-background">
              <tr>
                <th scope="col" className="w-1/5 px-2 sm:px-4 py-3 text-left"><span className="sr-only">Aspect</span></th>
                {page.options.map((o) => <th key={o} scope="col" className="w-2/5 px-2 py-3 text-left font-display text-sm sm:px-4 sm:text-lg">{o}</th>)}
              </tr>
            </thead>
            <tbody>
              {page.rows.map(([aspect, first, second]) => (
                <tr key={aspect} className="border-t border-slate-100 align-top">
                  <th scope="row" className="px-2 py-3 sm:px-4 text-left font-semibold text-slate-600">{aspect}</th>
                  <td className="px-2 py-3 sm:px-4">{first}</td>
                  <td className="px-2 py-3 sm:px-4">{second}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h2 className="mt-10 font-display text-2xl font-bold">Which to choose</h2>
        {page.guidance.map((text) => <p key={text} className="mt-3 text-slate-700">{text}</p>)}
        <p className="mt-4 text-xs text-slate-500">General engineering guidance. Confirm the final specification against your site conditions and applicable standards.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/quote" className="btn-accent">Request a Quote</Link>
          <Link href={`/products?category=${page.categorySlug}`} className="btn-outline">View {page.categoryName}</Link>
        </div>
        <div className="mt-12 border-t border-slate-200 pt-8">
          <LocationLinks title="Other comparisons" links={others} />
        </div>
      </Container>
    </>
  );
}
