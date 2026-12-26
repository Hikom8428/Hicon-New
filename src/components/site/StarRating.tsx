import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({ rating }: { rating: number }) {
  return (
    <div role="img" aria-label={`Rated ${rating} out of 5`} className="mb-3 flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden className={cn("h-4 w-4", n <= rating ? "fill-accent text-accent" : "text-slate-300")} />
      ))}
    </div>
  );
}
