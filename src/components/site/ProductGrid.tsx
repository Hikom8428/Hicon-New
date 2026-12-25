"use client";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { ProductCard, type CardData } from "./ProductCard";

export function ProductGrid({ products }: { products: CardData[] }) {
  return (
    <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <StaggerItem key={p.slug}><ProductCard product={p} /></StaggerItem>
      ))}
    </Stagger>
  );
}
