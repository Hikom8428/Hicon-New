import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { BlogCategoryChips, BlogPostGrid } from "@/components/site/BlogPostGrid";
import { Container, PageHeader } from "@/components/site/Section";
import { db } from "@/lib/db";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "Knowledge Hub", description: "Practical guides on cold room doors, insulated panels, clean rooms and loading bays.", path: "/blog" });

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  // Old filter URLs move to the dedicated category pages.
  const { category } = await searchParams;
  if (category) permanentRedirect(`/blog/category/${encodeURIComponent(category)}`);
  const [categories, posts] = await Promise.all([
    db.blogCategory.findMany({ orderBy: { order: "asc" } }),
    db.blogPost.findMany({ where: { status: "PUBLISHED" }, orderBy: { publishedAt: "desc" }, include: { category: true } }),
  ]);
  return (
    <>
      <PageHeader title="Knowledge Hub" text="Practical notes for people who specify, buy and maintain insulated doors and panels." crumbs={[{ label: "Blog" }]} />
      <Container>
        <BlogCategoryChips categories={categories} />
        <BlogPostGrid posts={posts} />
      </Container>
    </>
  );
}
