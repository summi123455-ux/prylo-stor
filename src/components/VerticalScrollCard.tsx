import React from "react";
import { ChevronRight } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { formatWeightShortLabel } from "../utils/weightPricing";
import { ProductImage } from "./ProductImage";

export const VerticalScrollCard: React.FC = () => {
  const { products, allProductsCardIds, navigate } = useStore();

  const cardProducts = (
    allProductsCardIds.length > 0
      ? allProductsCardIds
          .map((id) => products.find((p) => p.id === id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
      : products
  );

  if (!cardProducts.length) return null;

  return (
    <section aria-label="Explore All Prylo Products" className="max-w-5xl mx-auto px-4 py-3">
      <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] overflow-hidden shadow-xs">
        <div className="px-4 py-3.5 bg-[var(--prylo-surface)]/85 border-b border-[var(--prylo-border)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] sm:text-xl font-extrabold tracking-tight text-[var(--prylo-text)] truncate">
                Explore All Prylo Products
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-[11px] font-extrabold tabular-nums shrink-0">
                {cardProducts.length} Items
              </span>
            </div>
            <p className="text-xs sm:text-[13px] font-semibold text-[var(--prylo-text-muted)] mt-0.5">
              Browse our complete Kerala catalog in one clean feed
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: "categories" })}
            className="text-xs sm:text-[13px] font-extrabold text-[var(--prylo-primary-hover)] hover:underline whitespace-nowrap shrink-0"
          >
            All Categories
          </button>
        </div>

        {/* Natural full-flow product catalog list (no nested scroll trapping) */}
        <div className="h-auto overflow-visible divide-y divide-[var(--prylo-border)]/70">
          {cardProducts.map((product) => {
            const discountPct =
              product.mrp > product.basePrice
                ? Math.round(((product.mrp - product.basePrice) / product.mrp) * 100)
                : 0;

            return (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate({ view: "product", productId: product.id })}
                className="w-full p-4 flex items-center gap-4 text-left hover:bg-[var(--prylo-surface)]/40 active:bg-[var(--prylo-surface)]/70 transition-colors"
              >
                <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden bg-[var(--prylo-surface)] shrink-0 border border-[var(--prylo-border)]/60">
                  <ProductImage src={product.image} alt={product.name} className="w-full h-full object-cover" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-semibold tracking-[0.015em] text-[#6E5644] truncate">
                    {product.brand}
                  </div>
                  <div className="text-[15px] sm:text-[15.5px] font-bold text-[#140D08] leading-snug tracking-[-0.005em] line-clamp-2 mt-0.5">
                    {product.name}
                  </div>
                  <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 mt-2">
                    {discountPct > 0 && (
                      <span className="text-[13px] font-bold text-[#B46928] tabular-nums tracking-tight">
                        -{discountPct}%
                      </span>
                    )}
                    <span className="inline-flex items-baseline tabular-nums text-[#140D08]">
                      <span className="text-[12.5px] font-bold relative -top-1 mr-0.5">₹</span>
                      <span className="text-[19px] font-bold leading-none tracking-[-0.015em]">
                        {product.basePrice}
                      </span>
                      {product.pricingMode === "weight" ? (
                        <span className="text-[11.5px] font-semibold text-[#6E5644] ml-1">
                          / {formatWeightShortLabel(product.baseWeightGrams || 100)}
                        </span>
                      ) : null}
                    </span>
                    {product.mrp > product.basePrice && (
                      <span className="text-[11.5px] font-medium tabular-nums line-through decoration-1 text-[#6E5644]">
                        ₹{product.mrp}
                      </span>
                    )}
                    {product.mrp > product.basePrice && (
                      <span className="text-[11.5px] font-semibold text-[#1F6E43] tabular-nums">
                        Save ₹{product.mrp - product.basePrice}
                      </span>
                    )}
                  </div>
                </div>

                <ChevronRight
                  className="w-4 h-4 text-[var(--prylo-text-muted)] shrink-0"
                  strokeWidth={2.4}
                />
              </button>
            );
          })}
        </div>

        <div className="px-4 py-2.5 bg-[var(--prylo-bg)] border-t border-[var(--prylo-border)]/70 text-[11.5px] font-bold text-[var(--prylo-text-muted)] text-center tabular-nums">
          Showing all {cardProducts.length} Prylo products
        </div>
      </div>
    </section>
  );
};
