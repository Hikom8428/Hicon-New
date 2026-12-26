import type { MetadataRoute } from "next";
import { CITIES } from "@/lib/cities";
import { comparePath, COMPARISONS } from "@/lib/comparisons";
import { db } from "@/lib/db";
import { CATEGORY_COPY, locationPath } from "@/lib/locations";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Entry = MetadataRoute.Sitemap[number];
type Frequency = NonNullable<Entry["changeFrequency"]>;

// Filtered listings (?category=&industry=) are left out: they canonicalise to /products.
const FIXED: [path: string, changeFrequency: Frequency, priority: number][] = [
  ["/", "weekly", 1],
  ["/products", "weekly", 0.9],
  ["/industries", "monthly", 0.8],
  ["/services", "monthly", 0.7],
  ["/projects", "monthly", 0.7],
  ["/quote", "yearly", 0.7],
  ["/contact", "yearly", 0.7],
  ["/blog", "weekly", 0.6],
  ["/about", "yearly", 0.6],
  ["/downloads", "monthly", 0.5],
  ["/about/certifications", "yearly", 0.5],
  ["/about/mission-vision", "yearly", 0.4],
  ["/about/values", "yearly", 0.4],
  ["/about/director-message", "yearly", 0.4],
];

const entry = (path: string, changeFrequency: Frequency, priority: number, lastModified?: Date): Entry => ({
  url: absoluteUrl(path),
  changeFrequency,
  priority,
  ...(lastModified && { lastModified }),
});

const latest = (rows: { updatedAt: Date }[]) =>
  rows.length ? new Date(Math.max(...rows.map((r) => r.updatedAt.getTime()))) : undefined;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, industries, posts, categories, blogCategories] = await Promise.all([
    db.product.findMany({ where: { active: true, category: { active: true } }, select: { slug: true, updatedAt: true } }),
    db.industry.findMany({ where: { active: true }, select: { slug: true } }),
    db.blogPost.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ where: { active: true, slug: { in: Object.keys(CATEGORY_COPY) } }, orderBy: { order: "asc" }, select: { slug: true } }),
    db.blogCategory.findMany({ orderBy: { order: "asc" }, select: { slug: true } }),
  ]);
  // Only listings backed by timestamped rows get a lastModified.
  const listingModified: Record<string, Date | undefined> = { "/products": latest(products), "/blog": latest(posts) };
  return [
    ...FIXED.map(([path, frequency, priority]) => entry(path, frequency, priority, listingModified[path])),
    ...products.map((p) => entry(`/products/${p.slug}`, "monthly", 0.8, p.updatedAt)),
    ...industries.map((i) => entry(`/industries/${i.slug}`, "monthly", 0.8)),
    ...posts.map((p) => entry(`/blog/${p.slug}`, "monthly", 0.6, p.updatedAt)),
    ...blogCategories.map((c) => entry(`/blog/category/${c.slug}`, "weekly", 0.5)),
    ...COMPARISONS.map((c) => entry(comparePath(c.slug), "yearly", 0.5)),
    ...categories.flatMap((c) => CITIES.map((city) => entry(locationPath(c.slug, city.slug), "monthly", 0.6))),
  ];
}
