/** Wordmark used until an official logo file is uploaded in Admin → Settings. */
export function Logo({ src, name, light = false }: { src: string; name: string; light?: boolean }) {
  if (src && src !== "/logo.svg") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={name} className={`h-10 w-auto max-w-[180px] object-contain ${light ? "rounded bg-white p-1" : ""}`} />
    );
  }
  return (
    <span className="flex items-center gap-2.5" aria-label={name}>
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M20 1 39 20 20 39 1 20Z" className={light ? "fill-white" : "fill-primary"} />
        <path d="M13 12h4v6h6v-6h4v16h-4v-6h-6v6h-4Z" className={light ? "fill-primary" : "fill-white"} />
      </svg>
      <span className="leading-none">
        <span className={`block font-display text-2xl font-bold tracking-wide ${light ? "text-white" : "text-primary"}`}>HICON</span>
        <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-accent">Door to the World</span>
      </span>
    </span>
  );
}
