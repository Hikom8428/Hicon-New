"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";

export function IndustryCards({ industries, to, eager = 0 }: {
  industries: { slug: string; name: string; summary: string; image: string }[];
  /** "products" opens the filtered product list, "industry" the solution page. */
  to: "products" | "industry";
  /** Number of leading cards that are visible without scrolling. */
  eager?: number;
}) {
  return (
    <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {industries.map((i, index) => {
        const priority = index < eager;
        const card = (
          <Link href={to === "products" ? `/products?industry=${i.slug}` : `/industries/${i.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
            <span className="relative block aspect-[4/3] overflow-hidden"><SmartImage src={i.image} alt="" priority={priority} sizes="(min-width: 1280px) 234px, (min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw" className="transition duration-500 group-hover:scale-105" /></span>
            <span className="flex flex-1 flex-col p-4">
              <span className="font-display text-lg font-semibold leading-snug">{i.name}</span>
              <span className="mt-1 line-clamp-3 flex-1 text-sm text-slate-600">{i.summary}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                {to === "products" ? "View products" : "Explore"} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
        );
        return priority
          ? <div key={i.slug} className="animate-rise">{card}</div>
          : <StaggerItem key={i.slug}>{card}</StaggerItem>;
      })}
    </Stagger>
  );
}
