import React from "react";
import { Heart } from "lucide-react";
import { Product } from "../types/store";
import { useStore } from "../store/StoreContext";
import { formatWeightShortLabel } from "../utils/weightPricing";
import { ProductImage } from "./ProductImage";

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(({ product }) => {
  const { navigate, wishlistIds, toggleWishlist } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);
  const discountPct =
    product.mrp > product.basePrice
      ? Math.round(((product.mrp - product.basePrice) / product.mrp) * 100)
      : 0;

  return (
    <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] overflow-hidden flex flex-col hover:-translate-y-0.5 transition-transform shadow-xs">
      <div className="relative aspect-[4/5] w-full bg-[var(--prylo-surface)] overflow-hidden">
        <button
          type="button"
          onClick={() => navigate({ view: "product", productId: product.id })}
          className="block w-full h-full text-left"
        >
          <ProductImage src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/92 border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-primary)] shadow-xs active:scale-90 transition-transform"
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={2.4}
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={() => navigate({ view: "product", productId: product.id })}
        className="p-3.5 flex-1 flex flex-col justify-between text-left gap-2.5"
      >
        <div className="space-y-1">
          <div className="text-[11px] font-semibold tracking-[0.015em] text-[#6E5644] truncate">
            {product.brand}
          </div>
          <h3 className="text-[15px] sm:text-[15.5px] font-bold text-[#140D08] leading-snug tracking-[-0.005em] line-clamp-2">
            {product.name}
          </h3>
        </div>

        <div className="pt-2 border-t border-[var(--prylo-border)]/55 space-y-1">
          <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5">
            {discountPct > 0 && (
              <span className="text-[13px] font-bold text-[#B46928] tabular-nums tracking-tight">
                -{discountPct}%
              </span>
            )}
            <span className="inline-flex items-baseline tabular-nums text-[#140D08]">
              <span className="text-[12.5px] font-bold relative -top-1 mr-0.5">₹</span>
              <span className="text-[20px] sm:text-[21px] font-bold leading-none tracking-[-0.015em]">
                {product.basePrice}
              </span>
            </span>
            {product.pricingMode === "weight" && (
              <span className="text-[11.5px] font-semibold text-[#6E5644]">
                / {formatWeightShortLabel(product.baseWeightGrams || 100)}
              </span>
            )}
          </div>

          {product.mrp > product.basePrice && (
            <div className="flex items-center justify-between gap-2 text-[11.5px] leading-tight">
              <span className="font-medium tabular-nums text-[#6E5644]">
                M.R.P.:{" "}
                <span className="line-through decoration-1">₹{product.mrp}</span>
              </span>
              <span className="font-semibold text-[#1F6E43] tabular-nums shrink-0">
                Save ₹{product.mrp - product.basePrice}
              </span>
            </div>
          )}
        </div>
      </button>
    </div>
  );
});
