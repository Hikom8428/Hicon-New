import type { Metadata } from "next";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Hicon Engineering";
export const DEFAULT_OG_IMAGE = "/images/site/og-default.jpg";

/** Absolute form of a site path; external URLs pass through unchanged. */
export const absoluteUrl = (path: string) => new URL(path, siteUrl).href;

/** Canonical form of a site path: no query string, hash or trailing slash. */
export const cleanPath = (path: string) => path.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";

export function pageMeta(opts: { title: string; description: string; path: string; image?: string; absoluteTitle?: boolean }): Metadata {
  // Social networks do not render SVG previews.
  const image = opts.image && !/\.svg(\?|$)/i.test(opts.image) ? opts.image : DEFAULT_OG_IMAGE;
  const path = cleanPath(opts.path);
  const fullTitle = opts.absoluteTitle ? opts.title : `${opts.title} | ${SITE_NAME}`;
  return {
    title: { absolute: fullTitle },
    description: opts.description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description: opts.description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_IN",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description: opts.description, images: [image] },
  };
}
