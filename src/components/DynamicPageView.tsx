import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { ProductCard } from "./ProductCard";

interface DynamicPageViewProps {
  pageNumber: number;
}

export const DynamicPageView: React.FC<DynamicPageViewProps> = ({ pageNumber }) => {
  const { getPageConfig, products, navigate } = useStore();
  const [jumpInput, setJumpInput] = useState(String(pageNumber));

  const clamped = Math.min(100, Math.max(1, pageNumber));
  const page = getPageConfig(clamped);

  const pageProducts = page.featuredProductIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const fallbackAssigned = products.filter(
    (p) => p.pageNumber === clamped && !pageProducts.some((fp) => fp.id === p.id)
  );
  const displayProducts = [...pageProducts, ...fallbackAssigned];

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Math.min(100, Math.max(1, Number(jumpInput) || 1));
    setJumpInput(String(target));
    navigate({ view: "page", pageNumber: target });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-4">
      {/* Page Banner */}
      <div className="rounded-2xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--prylo-primary)]">
            <Layers className="w-4 h-4" strokeWidth={2.5} />
            <span className="tabular-nums">Dynamic Page {clamped} of 100</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={clamped <= 1}
              onClick={() => {
                const prev = Math.max(1, clamped - 1);
                setJumpInput(String(prev));
                navigate({ view: "page", pageNumber: prev });
              }}
              aria-label="Previous page"
              className="w-9 h-9 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text)] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              disabled={clamped >= 100}
              onClick={() => {
                const next = Math.min(100, clamped + 1);
                setJumpInput(String(next));
                navigate({ view: "page", pageNumber: next });
              }}
              aria-label="Next page"
              className="w-9 h-9 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text)] disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <h1 className="text-lg sm:text-xl font-extrabold text-[var(--prylo-text)]">
          {page.title}
        </h1>
        <p className="text-xs sm:text-sm font-semibold text-[var(--prylo-text-muted)] mt-1">
          {page.subtitle}
        </p>
        <div className="mt-3 px-3 py-2 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]">
          {page.bannerText}
        </div>
      </div>

      {/* Quick Page 1-100 Navigator */}
      <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[1, 2, 3, 4, 5, 6, 7, 19, 25, 31, 50, 100].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                setJumpInput(String(num));
                navigate({ view: "page", pageNumber: num });
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                clamped === num
                  ? "bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)]"
                  : "bg-[var(--prylo-surface)] text-[var(--prylo-text)]"
              }`}
            >
              P{num}
            </button>
          ))}
        </div>

        <form onSubmit={handleJump} className="flex items-center gap-1.5 shrink-0">
          <label htmlFor="page-jump-input" className="text-xs font-bold text-[var(--prylo-text-muted)]">
            Go to (1–100):
          </label>
          <input
            id="page-jump-input"
            type="number"
            min={1}
            max={100}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            className="w-16 h-9 px-2 rounded-lg bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-extrabold tabular-nums text-[var(--prylo-text)] text-center"
          />
          <button
            type="submit"
            className="h-9 px-3 rounded-lg bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold"
          >
            Go
          </button>
        </form>
      </div>

      {/* Assigned Products */}
      <div>
        <h2 className="text-base font-extrabold text-[var(--prylo-text)] mb-2.5">
          Featured on Page {clamped}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {displayProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </div>
    </div>
  );
};
