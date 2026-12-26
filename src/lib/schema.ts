// schema.org JSON-LD builders. Every value comes from the database; a property
// with no real data is left out, never filled with a placeholder.
import { absoluteUrl } from "./seo";
import { whatsappLink } from "./whatsapp";

const CONTEXT = "https://schema.org";
const organizationId = () => absoluteUrl("/#organization");

type Company = {
  companyName: string;
  logoUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  linkedinUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
};

export type Crumb = { label: string; href?: string };

export function organizationSchema(s: Company) {
  const contactPoint = [
    s.phone && { "@type": "ContactPoint", contactType: "sales", telephone: s.phone },
    s.whatsapp && { "@type": "ContactPoint", contactType: "sales", name: "WhatsApp", telephone: `+${new URL(whatsappLink(s.whatsapp)).pathname.slice(1)}`, url: whatsappLink(s.whatsapp) },
  ].filter(Boolean);
  const sameAs = [s.linkedinUrl, s.facebookUrl, s.youtubeUrl, s.instagramUrl].filter((url) => /^https?:\/\//i.test(url));
  return {
    "@context": CONTEXT,
    "@type": "Organization",
    "@id": organizationId(),
    name: s.companyName,
    url: absoluteUrl("/"),
    ...(s.logoUrl && { logo: absoluteUrl(s.logoUrl) }),
    ...(s.email && { email: s.email }),
    ...(s.phone && { telephone: s.phone }),
    ...(contactPoint.length && { contactPoint }),
    ...(sameAs.length && { sameAs }),
  };
}

export function localBusinessSchema(s: Company, image?: string) {
  return {
    "@context": CONTEXT,
    "@type": "LocalBusiness",
    "@id": absoluteUrl("/contact#localbusiness"),
    name: s.companyName,
    url: absoluteUrl("/contact"),
    // SiteSettings holds the address as one line, so it is emitted as text
    // rather than guessed apart into PostalAddress fields.
    address: s.address,
    parentOrganization: { "@id": organizationId() },
    ...(image && { image: absoluteUrl(image) }),
    ...(s.phone && { telephone: s.phone }),
    ...(s.email && { email: s.email }),
  };
}

export function productSchema(p: {
  slug: string;
  name: string;
  summary: string;
  category: { name: string };
  images: { url: string }[];
  tempRange: string;
  thickness: string;
  insulationCore: string;
  operation: string;
}) {
  const additionalProperty = [
    ["Temperature range", p.tempRange],
    ["Thickness", p.thickness],
    ["Insulation core", p.insulationCore],
    ["Door operation", p.operation],
  ]
    .filter(([, value]) => value)
    .map(([name, value]) => ({ "@type": "PropertyValue", name, value }));
  return {
    "@context": CONTEXT,
    "@type": "Product",
    name: p.name,
    description: p.summary,
    url: absoluteUrl(`/products/${p.slug}`),
    category: p.category.name,
    brand: { "@type": "Brand", name: "Hicon" },
    ...(p.images.length && { image: p.images.map((i) => absoluteUrl(i.url)) }),
    ...(additionalProperty.length && { additionalProperty }),
  };
}

export function blogPostingSchema(
  post: { slug: string; title: string; excerpt: string; thumbnail: string; publishedAt: Date | null; updatedAt: Date },
  companyName: string,
) {
  // Posts carry no byline, so the company that publishes them is the author.
  const company = { "@type": "Organization", "@id": organizationId(), name: companyName, url: absoluteUrl("/") };
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@context": CONTEXT,
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url,
    mainEntityOfPage: url,
    dateModified: post.updatedAt.toISOString(),
    author: company,
    publisher: company,
    ...(post.publishedAt && { datePublished: post.publishedAt.toISOString() }),
    ...(post.thumbnail && { image: absoluteUrl(post.thumbnail) }),
  };
}

export function reviewSchema(t: { author: string; quote: string; rating: number }) {
  return {
    "@context": CONTEXT,
    "@type": "Review",
    itemReviewed: { "@type": "Organization", "@id": organizationId() },
    author: { "@type": "Person", name: t.author },
    reviewBody: t.quote,
    reviewRating: { "@type": "Rating", ratingValue: t.rating, bestRating: 5, worstRating: 1 },
  };
}

/** `ratings` must be non-empty and hold only real ratings. */
export function aggregateRatingSchema(ratings: number[]) {
  const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
  return {
    "@type": "AggregateRating",
    ratingValue: Math.round(average * 10) / 10,
    reviewCount: ratings.length,
    bestRating: 5,
    worstRating: 1,
  };
}

/** Review nodes plus the company's average, or nothing at all while no testimonial is rated. */
export function testimonialRatingSchemas(testimonials: { author: string; quote: string; rating: number | null }[], companyName: string) {
  const rated = testimonials.filter((t): t is typeof t & { rating: number } => t.rating != null);
  if (rated.length === 0) return [];
  return [
    ...rated.map(reviewSchema),
    {
      "@context": CONTEXT,
      "@type": "Organization",
      "@id": organizationId(),
      name: companyName,
      aggregateRating: aggregateRatingSchema(rated.map((t) => t.rating)),
    },
  ];
}

/** Same crumbs as the visible trail; "Home" is prepended and the current page may omit href. */
export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: [{ label: "Home", href: "/" }, ...crumbs].map(({ label, href }: Crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: label,
      ...(href && { item: absoluteUrl(href) }),
    })),
  };
}

export function faqPageSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
