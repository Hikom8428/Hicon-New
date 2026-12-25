import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/site/Section";
import { SmartImage } from "@/components/ui/SmartImage";
import { db } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "Knowledge Hub", description: "Practical guides on cold room doors, insulated panels, clean rooms and loading bays.", path: "/blog" });

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [categories, posts] = await Promise.all([
    db.blogCategory.findMany({ orderBy: { order: "asc" } }),
    db.blogPost.findMany({
      where: { status: "PUBLISHED", ...(category ? { category: { slug: category } } : {}) },
      orderBy: { publishedAt: "desc" },
      include: { category: true },
    }),
  ]);
  const chip = (on: boolean) => cn("rounded-full border px-3 py-1.5 text-sm font-semibold", on ? "border-primary bg-primary text-white" : "border-slate-300 bg-white hover:border-primary");
  return (
    <>
      <PageHeader title="Knowledge Hub" text="Practical notes for people who specify, buy and maintain insulated doors and panels." crumbs={[{ label: "Blog" }]} />
      <Container>
        <div className="mb-8 flex flex-wrap gap-2">
          <Link href="/blog" className={chip(!category)}>All</Link>
          {categories.map((c) => <Link key={c.id} href={`/blog?category=${c.slug}`} className={chip(c.slug === category)}>{c.name}</Link>)}
        </div>
        {posts.length === 0 && <p className="card p-8 text-center text-slate-600">No articles in this category yet.</p>}
        <div className="grid gap-6 md:grid-cols-3">
          {posts.map((post, i) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="card card-hover flex flex-col overflow-hidden">
              <div className="relative aspect-video"><SmartImage src={post.thumbnail} alt="" priority={i < 3} sizes="(min-width: 1280px) 400px, (min-width: 768px) 33vw, 100vw" /></div>
              <div className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-accent">{post.category?.name}</p>
                <h2 className="mt-1 font-display text-xl font-semibold">{post.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{post.excerpt}</p>
                {post.publishedAt && <p className="mt-3 text-xs text-slate-500">{formatDate(post.publishedAt)}</p>}
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </>
  );
}
