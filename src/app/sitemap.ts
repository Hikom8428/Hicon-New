import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, industries, posts] = await Promise.all([
    db.product.findMany({ where: { active: true, category: { active: true } }, select: { slug: true, updatedAt: true } }),
    db.industry.findMany({ where: { active: true }, select: { slug: true } }),
    db.blogPost.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
  ]);
  const fixed = ["", "/about", "/about/mission-vision", "/about/values", "/about/director-message", "/about/certifications",
    "/industries", "/products", "/services", "/projects", "/downloads", "/blog", "/quote", "/contact"];
  return [
    ...fixed.map((path) => ({ url: `${siteUrl}${path}` })),
    ...products.map((p) => ({ url: `${siteUrl}/products/${p.slug}`, lastModified: p.updatedAt })),
    ...industries.map((i) => ({ url: `${siteUrl}/industries/${i.slug}` })),
    ...posts.map((p) => ({ url: `${siteUrl}/blog/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
