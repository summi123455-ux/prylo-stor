import React from "react";
import { useStore } from "../store/StoreContext";
import { ProductCard } from "./ProductCard";

interface SearchViewProps {
  query: string;
}

export const SearchView: React.FC<SearchViewProps> = ({ query }) => {
  const { products, categories, subCategories, navigate } = useStore();
  const q = query.trim().toLowerCase();

  const matched = products.filter((p) => {
    const cat = categories.find((c) => c.id === p.categoryId)?.name.toLowerCase() || "";
    const sub = subCategories.find((s) => s.id === p.subCategoryId)?.name.toLowerCase() || "";
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      cat.includes(q) ||
      sub.includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.sizes || []).some((s) => s.toLowerCase().includes(q)) ||
      (p.variants || []).some((v) => v.toLowerCase().includes(q)) ||
      (p.pricingMode === "weight" &&
        ("100g 200g 300g 400g 500g 600g 700g 800g 900g 1kg weight gram".includes(q) || q.endsWith("g")))
    );
  });

  return (
    <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-4">
      <div>
        <h1 className="text-lg font-extrabold text-[var(--prylo-text)]">
          Search Results for &ldquo;{query}&rdquo;
        </h1>
        <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-0.5 tabular-nums">
          {matched.length} {matched.length === 1 ? "item" : "items"} found
        </p>
      </div>

      {matched.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {matched.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-8 text-center">
          <p className="text-sm font-bold text-[var(--prylo-text)]">
            No matching products found.
          </p>
          <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-1">
            Try searching for Majboos, Biriyani, Honey, Lighter, Gift Chocolate, Balm, or Oil.
          </p>
          <button
            type="button"
            onClick={() => navigate({ view: "categories" })}
            className="mt-4 px-4 py-2.5 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold"
          >
            Browse All Categories
          </button>
        </div>
      )}
    </div>
  );
};
