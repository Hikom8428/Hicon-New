import { ProductsListing } from "@/components/site/ProductsListing";

// Internal target of the /products?category=&industry= rewrites; "_" means "no filter".
export { metadata } from "../../../products/page";
export const revalidate = 3600;
export const generateStaticParams = () => [];

export default async function FilteredProductsPage({ params }: { params: Promise<{ category: string; industry: string }> }) {
  const { category, industry } = await params;
  return <ProductsListing category={category === "_" ? undefined : category} industry={industry === "_" ? undefined : industry} />;
}
