"use client";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { ProductCard, type CardData } from "./ProductCard";

/** `eager` is the number of leading cards that are visible without scrolling. */
export function ProductGrid({ products, eager = 0 }: { products: CardData[]; eager?: number }) {
  return (
    <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p, i) =>
        i < eager ? (
          <div key={p.slug} className="animate-rise"><ProductCard product={p} priority /></div>
        ) : (
          <StaggerItem key={p.slug}><ProductCard product={p} /></StaggerItem>
        ),
      )}
    </Stagger>
  );
}
