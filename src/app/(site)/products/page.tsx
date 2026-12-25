import type { Metadata } from "next";
import { ProductsListing } from "@/components/site/ProductsListing";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Products",
  description: "PUF and Rockwool panels, cold room, clean room and OT doors, high speed doors, dock equipment and reefer bodies by Hicon.",
  path: "/products",
});

// Filtered URLs (?category=&industry=) are rewritten to /products-filter in next.config.mjs,
// so this page never reads searchParams and can be cached.
export default function ProductsPage() {
  return <ProductsListing />;
}
