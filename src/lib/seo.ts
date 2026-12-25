import type { Metadata } from "next";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Hicon Engineering";
export const DEFAULT_OG_IMAGE = "/images/site/og-default.jpg";

export function pageMeta(opts: { title: string; description: string; path: string; image?: string; absoluteTitle?: boolean }): Metadata {
  const image = opts.image || DEFAULT_OG_IMAGE;
  const fullTitle = opts.absoluteTitle ? opts.title : `${opts.title} | ${SITE_NAME}`;
  return {
    title: { absolute: fullTitle },
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      title: fullTitle,
      description: opts.description,
      url: opts.path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_IN",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description: opts.description, images: [image] },
  };
}
