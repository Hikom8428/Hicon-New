import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Fills its (relative, sized) parent. Bundled and uploaded raster images go through the
 * Next optimiser; SVGs and external URLs are used directly so any host works.
 */
export function SmartImage({ src, alt, sizes = "(min-width: 1024px) 33vw, 100vw", className, priority }: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) {
    return <div role="img" aria-label={alt} className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300" />;
  }
  if (/^\/(images|uploads)\/.+\.(jpe?g|png|webp)$/i.test(src)) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} className={cn("absolute inset-0 h-full w-full object-cover", className)} />;
}
