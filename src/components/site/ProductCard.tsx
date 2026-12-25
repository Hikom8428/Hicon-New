import Link from "next/link";
import { SmartImage } from "@/components/ui/SmartImage";

export interface CardData {
  slug: string;
  name: string;
  badge: string;
  summary: string;
  image: string;
  categoryName: string;
}

// Matches ProductGrid: 1 / 2 / 3 columns inside the max-w-7xl container.
const CARD_SIZES = "(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

export function ProductCard({ product, priority }: { product: CardData; priority?: boolean }) {
  const href = `/products/${product.slug}`;
  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-slate-100" tabIndex={-1} aria-hidden="true">
        <SmartImage src={product.image} alt="" priority={priority} sizes={CARD_SIZES} className="!object-contain transition duration-500 group-hover:scale-105" />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-neutral-dark/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{product.badge}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-accent">{product.categoryName}</p>
        <h3 className="mt-1 font-display text-xl font-semibold"><Link href={href} className="hover:text-primary">{product.name}</Link></h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600">{product.summary}</p>
        <div className="mt-4 flex gap-2">
          <Link href={href} className="btn-outline flex-1 !px-3 !py-2">View Specs</Link>
          <Link href={`/quote?product=${product.slug}`} className="btn-primary flex-1 !px-3 !py-2">Get Quote</Link>
        </div>
      </div>
    </article>
  );
}
