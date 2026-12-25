"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import { ProductGrid } from "./ProductGrid";
import type { CardData } from "./ProductCard";

export function CatalogTabs({ tabs }: { tabs: { id: string; label: string; products: CardData[] }[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = tabs[active];

  function onKey(e: KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + tabs.length) % tabs.length;
    setActive(next);
    refs.current[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label="Product categories" onKeyDown={onKey} className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            type="button"
            id={`tab-${tab.id}`}
            aria-selected={i === active}
            aria-controls="catalog-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              i === active ? "border-primary bg-primary text-white" : "border-slate-300 bg-white text-slate-700 hover:border-primary hover:text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {current && (
        <div role="tabpanel" id="catalog-panel" aria-labelledby={`tab-${current.id}`}>
          <ProductGrid key={current.id} products={current.products} />
        </div>
      )}
    </div>
  );
}
