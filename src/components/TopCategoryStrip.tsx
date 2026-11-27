import React from "react";
import { useStore } from "../store/StoreContext";
import { ProductImage } from "./ProductImage";

export const TopCategoryStrip: React.FC = () => {
  const { categories, navigate } = useStore();

  const topCategories = [...categories]
    .filter((c) => c.isTopStrip)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section
      aria-label="Primary Categories"
      className="bg-[var(--prylo-surface)]/55 border-b border-[var(--prylo-border)]/70 pt-3 pb-2.5"
    >
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
          {topCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate({ view: "categories", categoryId: cat.id })}
              className="shrink-0 w-[82px] sm:w-[96px] flex flex-col items-center gap-1.5 p-1.5 rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] hover:border-[var(--prylo-primary)] active:bg-[var(--prylo-surface)] active:scale-95 transition-all"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-[var(--prylo-surface)]">
                <ProductImage src={cat.image} alt={cat.name} className="w-full h-full" />
              </div>
              <span className="text-[12px] sm:text-[12.5px] font-extrabold tracking-tight text-[var(--prylo-text)] text-center leading-tight whitespace-nowrap truncate max-w-full px-0.5">
                {cat.shortLabel}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
