import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn, formatDate } from "@/lib/utils";

type Post = Prisma.BlogPostGetPayload<{ include: { category: true } }>;

export function BlogCategoryChips({ categories, active }: { categories: { id: string; name: string; slug: string }[]; active?: string }) {
  const chip = (on: boolean) => cn("rounded-full border px-3 py-2.5 text-sm font-semibold sm:py-1.5", on ? "border-primary bg-primary text-white" : "border-slate-300 bg-white hover:border-primary");
  return (
    <div className="mb-8 flex flex-wrap gap-2">
      <Link href="/blog" className={chip(!active)}>All</Link>
      {categories.map((c) => <Link key={c.id} href={`/blog/category/${c.slug}`} className={chip(c.slug === active)}>{c.name}</Link>)}
    </div>
  );
}

export function BlogPostGrid({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return <p className="card p-8 text-center text-slate-600">No articles in this category yet.</p>;
  return (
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
  );
}
