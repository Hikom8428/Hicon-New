"use client";
import { useState } from "react";
import { SmartImage } from "@/components/ui/SmartImage";

export function ProductGallery({ images, name }: { images: { url: string; alt: string }[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index];
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Portrait door photos are shown whole rather than cropped. */}
        <SmartImage key={current?.url} src={current?.url ?? ""} alt={current?.alt || name} priority sizes="(min-width: 1280px) 604px, (min-width: 1024px) 50vw, 100vw" className="!object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto">
          {images.map((image, i) => (
            <button
              key={image.url + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
              className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${i === index ? "border-accent" : "border-transparent"}`}
            >
              <SmartImage src={image.url} alt="" sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
