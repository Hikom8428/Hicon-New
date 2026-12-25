import type { CardProduct } from "./queries";
import type { CardData } from "@/components/site/ProductCard";

export const toCard = (p: CardProduct): CardData => ({
  slug: p.slug,
  name: p.name,
  badge: p.badge,
  summary: p.summary,
  image: p.images[0]?.url ?? "",
  categoryName: p.category.name,
});
