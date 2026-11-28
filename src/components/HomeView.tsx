import React from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { DistrictBar } from "./DistrictBar";
import { FeaturedProductsCarousel } from "./FeaturedProductsCarousel";
import { HeroCarousel } from "./HeroCarousel";
import { MovingBannersCarousel } from "./MovingBannersCarousel";
import { NineSixteenSlider } from "./NineSixteenSlider";
import { ProductCard } from "./ProductCard";
import { PryloAIBanner } from "./PryloAIBanner";
import { PryloBulkBanner } from "./PryloBulkBanner";
import { TopCategoryStrip } from "./TopCategoryStrip";
import { VerticalScrollCard } from "./VerticalScrollCard";

export const HomeView: React.FC = () => {
  const { products, navigate } = useStore();
  const featured = products.slice(0, 6);

  return (
    <div className="pb-24">
      <AnnouncementTicker />
      <DistrictBar />
      <TopCategoryStrip />
      <HeroCarousel />
      <NineSixteenSlider />
      <MovingBannersCarousel />
      <FeaturedProductsCarousel />
      <PryloAIBanner />
      <PryloBulkBanner />
      <VerticalScrollCard />

      {/* Clean Featured Collection Grid */}
      <section aria-label="Featured Kerala Store" className="max-w-5xl mx-auto px-4 pt-3 pb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-[17px] sm:text-xl font-extrabold tracking-tight text-[var(--prylo-text)]">
              Popular Across Kerala
            </h2>
            <p className="text-xs sm:text-[13px] font-semibold text-[var(--prylo-text-muted)]">
              Tap any item for live 100g–1kg calculator or Kiddu size selector
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: "categories" })}
            className="inline-flex items-center gap-1 text-xs sm:text-[13px] font-extrabold text-[var(--prylo-primary-hover)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>All Items</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.6} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Compact Dynamic Pages 1-100 Quick Access */}
      <section aria-label="Catalog Pages 1 to 100" className="max-w-5xl mx-auto px-4 pt-2 pb-4">
        <div className="rounded-2xl bg-[var(--prylo-surface)]/70 border border-[var(--prylo-border)] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-[var(--prylo-primary)] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-[var(--prylo-text)] truncate">
                Prylo Catalog Pages (1–100)
              </h3>
              <p className="text-xs font-semibold text-[var(--prylo-text-muted)] truncate">
                Jump directly to any curated showcase page from Page 1 to 100
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: "page", pageNumber: 1 })}
            className="px-3.5 py-2 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] text-[var(--prylo-on-primary)] text-xs font-extrabold whitespace-nowrap shrink-0"
          >
            Open Page 1
          </button>
        </div>
      </section>
    </div>
  );
};
