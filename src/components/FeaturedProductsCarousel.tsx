import React, { useRef, useState } from "react";
import { ChevronRight, Heart } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { formatWeightShortLabel } from "../utils/weightPricing";
import { ProductImage } from "./ProductImage";

export const FeaturedProductsCarousel: React.FC = () => {
  const { products, wishlistIds, toggleWishlist, navigate } = useStore();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const featuredProducts = products.slice(0, 8);
  if (featuredProducts.length === 0) return null;

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const children = Array.from(track.children) as HTMLElement[];
    if (children.length === 0) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    children.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - trackCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    if (closestIdx !== activeIndex) {
      setActiveIndex(closestIdx);
    }
  };

  const scrollToCard = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = track.children[idx] as HTMLElement | undefined;
    if (!target) return;
    const left = target.offsetLeft - (track.clientWidth - target.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    setActiveIndex(idx);
  };

  return (
    <section aria-label="Featured Products Showcase" className="max-w-5xl mx-auto px-4 py-3">
      <div className="rounded-3xl bg-[var(--prylo-surface)]/80 border border-[var(--prylo-border)] p-4 sm:p-5 shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#140D08] leading-tight">
              Featured Products
            </h2>
            <p className="text-xs font-semibold text-[#6E5644] mt-0.5">
              Swipe left or right to preview Kerala bestsellers
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: "categories" })}
            className="inline-flex items-center gap-0.5 text-xs sm:text-sm font-extrabold text-[#B46928] hover:text-[#96531B] whitespace-nowrap shrink-0"
          >
            <span>See all</span>
            <ChevronRight className="w-4 h-4" strokeWidth={2.6} />
          </button>
        </div>

        {/* Horizontal Snap Carousel — never traps vertical page scrolling */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="overflow-x-auto overflow-y-visible snap-x snap-mandatory flex gap-4 no-scrollbar pb-2 -mx-1 px-1"
        >
          {featuredProducts.map((product) => {
            const isWishlisted = wishlistIds.includes(product.id);
            const discountPct =
              product.mrp > product.basePrice
                ? Math.round(((product.mrp - product.basePrice) / product.mrp) * 100)
                : 0;
            const imageCount =
              product.images && product.images.length > 1 ? product.images.length : 0;

            return (
              <div
                key={product.id}
                className="snap-center shrink-0 w-[82%] max-w-[340px] rounded-2xl bg-[#FDF9F5] border border-[var(--prylo-border)] p-4 shadow-md flex flex-col justify-between"
              >
                {/* Rounded-square bright image box */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white border border-[var(--prylo-border)]/50">
                  <button
                    type="button"
                    onClick={() => navigate({ view: "product", productId: product.id })}
                    className="block w-full h-full text-left"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
                    className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 border border-[var(--prylo-border)] flex items-center justify-center text-[#B46928] shadow-xs active:scale-90 transition-transform"
                  >
                    <Heart
                      className="w-4 h-4"
                      strokeWidth={2.4}
                      fill={isWishlisted ? "currentColor" : "none"}
                    />
                  </button>

                  {imageCount > 1 && (
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#140D08]/80 text-white text-[11px] font-bold tabular-nums">
                      1/{imageCount}
                    </span>
                  )}
                </div>

                {/* Product title + bold price */}
                <button
                  type="button"
                  onClick={() => navigate({ view: "product", productId: product.id })}
                  className="pt-3.5 text-left flex-1 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.015em] text-[#6E5644] truncate">
                      {product.brand}
                    </div>
                    <h3 className="font-bold text-[#140D08] text-base leading-snug line-clamp-2 mt-0.5">
                      {product.name}
                    </h3>
                  </div>

                  <div className="pt-2 border-t border-[var(--prylo-border)]/60 flex items-baseline justify-between gap-2 flex-wrap">
                    <div className="flex items-baseline gap-1.5">
                      <span className="inline-flex items-baseline tabular-nums text-[#140D08]">
                        <span className="text-xs font-bold relative -top-1 mr-0.5">₹</span>
                        <span className="text-xl font-bold leading-none tracking-tight">
                          {product.basePrice}
                        </span>
                      </span>
                      {product.pricingMode === "weight" && (
                        <span className="text-xs font-semibold text-[#6E5644]">
                          / {formatWeightShortLabel(product.baseWeightGrams || 100)}
                        </span>
                      )}
                      {product.mrp > product.basePrice && (
                        <span className="text-xs font-medium tabular-nums line-through text-[#6E5644] ml-1">
                          ₹{product.mrp}
                        </span>
                      )}
                    </div>

                    {discountPct > 0 && (
                      <span className="text-xs font-bold text-[#B46928] tabular-nums">
                        {discountPct}% OFF
                      </span>
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Centered pagination dots */}
        {featuredProducts.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {featuredProducts.map((prod, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  aria-label={`View featured product ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    isActive
                      ? "w-6 bg-[#B46928]"
                      : "w-2 bg-[#B46928]/30 hover:bg-[#B46928]/55"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
