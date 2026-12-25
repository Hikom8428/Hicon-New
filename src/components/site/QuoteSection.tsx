import { getCategoriesWithProducts, getIndustries } from "@/lib/queries";
import { QuoteForm } from "./QuoteForm";

export async function QuoteFormLoader({ productSlug, industrySlug }: { productSlug?: string; industrySlug?: string }) {
  const [industries, categories] = await Promise.all([getIndustries(), getCategoriesWithProducts()]);
  const productId = categories.flatMap((c) => c.products).find((p) => p.slug === productSlug)?.id;
  const industryId = industries.find((i) => i.slug === industrySlug)?.id;
  return (
    <QuoteForm
      key={`${productId ?? ""}:${industryId ?? ""}`}
      industries={industries.map(({ id, name }) => ({ id, name }))}
      categories={categories.map(({ name, products }) => ({ name, products: products.map(({ id, name }) => ({ id, name })) }))}
      defaultProductId={productId}
      defaultIndustryId={industryId}
    />
  );
}
