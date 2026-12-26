import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BlogCategoryChips, BlogPostGrid } from "@/components/site/BlogPostGrid";
import { Container, PageHeader } from "@/components/site/Section";
import { db } from "@/lib/db";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
export const generateStaticParams = () => db.blogCategory.findMany({ select: { slug: true } });

const load = cache((slug: string) =>
  db.blogCategory.findUnique({
    where: { slug },
    include: { posts: { where: { status: "PUBLISHED" }, orderBy: { publishedAt: "desc" }, include: { category: true } } },
  }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await load((await params).slug);
  if (!category) return { title: "Category not found" };
  return pageMeta({
    title: `${category.name} | Knowledge Hub`,
    description: `Articles on ${category.name} from the Hicon Knowledge Hub.`,
    path: `/blog/category/${category.slug}`,
  });
}

export default async function BlogCategoryPage({ params }: Props) {
  const category = await load((await params).slug);
  if (!category) notFound();
  const categories = await db.blogCategory.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader breadcrumbLd title={category.name} text={`Articles on ${category.name} from the Knowledge Hub.`} crumbs={[{ label: "Blog", href: "/blog" }, { label: category.name }]} />
      <Container>
        <BlogCategoryChips categories={categories} active={category.slug} />
        <BlogPostGrid posts={category.posts} />
      </Container>
    </>
  );
}
