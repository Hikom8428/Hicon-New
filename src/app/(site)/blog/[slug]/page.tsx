import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container, PageHeader } from "@/components/site/Section";
import { Markdown } from "@/components/ui/Markdown";
import { SmartImage } from "@/components/ui/SmartImage";
import { db } from "@/lib/db";
import { blogPostingSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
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
  const { companyName } = await getSettings();
  const crumbs = [
    { label: "Blog", href: "/blog" },
    ...(post.category ? [{ label: post.category.name, href: `/blog/category/${post.category.slug}` }] : []),
    { label: post.title },
  ];
  return (
    <>
      <JsonLd data={blogPostingSchema(post, companyName)} />
      <PageHeader breadcrumbLd title={post.title} text={post.excerpt} crumbs={crumbs} />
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
