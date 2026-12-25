import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Container, PageHeader } from "@/components/site/Section";
import { Markdown } from "@/components/ui/Markdown";
import { SmartImage } from "@/components/ui/SmartImage";
import { db } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
const load = cache((slug: string) => db.blogPost.findFirst({ where: { slug, status: "PUBLISHED" }, include: { category: true } }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await load((await params).slug);
  if (!post) return { title: "Article not found" };
  return pageMeta({ title: post.seoTitle || post.title, description: post.seoDescription || post.excerpt, path: `/blog/${post.slug}`, image: post.thumbnail });
}

export default async function BlogPostPage({ params }: Props) {
  const post = await load((await params).slug);
  if (!post) notFound();
  return (
    <>
      <PageHeader title={post.title} text={post.excerpt} crumbs={[{ label: "Blog", href: "/blog" }, { label: post.category?.name ?? "Article" }]} />
      <Container className="!max-w-3xl">
        {post.publishedAt && <p className="mb-4 text-sm text-slate-500">Published {formatDate(post.publishedAt)}</p>}
        {post.thumbnail && <div className="relative mb-8 aspect-video overflow-hidden rounded-xl"><SmartImage src={post.thumbnail} alt="" priority sizes="(min-width: 768px) 736px, 100vw" /></div>}
        <Markdown>{post.content}</Markdown>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/quote" className="btn-accent">Request a Quote</Link>
          <Link href="/blog" className="btn-outline">More articles</Link>
        </div>
      </Container>
    </>
  );
}
