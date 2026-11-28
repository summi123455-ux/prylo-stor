import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { ProductImage } from "./ProductImage";

export const NineSixteenSlider: React.FC = () => {
  const { nineSixteenBanners, navigateTarget } = useStore();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (nineSixteenBanners.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      const container = scrollRef.current;
      if (!container) return;
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (maxScrollLeft <= 4) return;
      if (container.scrollLeft >= maxScrollLeft - 8) {
        container.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        container.scrollBy({ left: 210, behavior: "smooth" });
      }
    }, 3800);
    return () => window.clearInterval(timer);
  }, [nineSixteenBanners.length, isPaused]);

  if (!nineSixteenBanners.length) return null;

  const scrollByCards = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const step = 210;
    scrollRef.current.scrollBy({
      left: direction === "right" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-label="Curated Vertical Collections"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      className="max-w-5xl mx-auto px-4 py-3"
    >
      <div className="flex items-center justify-between mb-2.5">
        <div>
          <h2 className="text-[17px] sm:text-xl font-extrabold tracking-tight text-[var(--prylo-text)] leading-tight">
            Prylo Spotlights
          </h2>
          <p className="text-xs sm:text-[13px] font-semibold text-[var(--prylo-text-muted)]">
            Swipe through Nattu Mart, This Week, Prylo Trend &amp; End of Month spotlights
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByCards("left")}
            aria-label="Scroll stories left"
            className="w-9 h-9 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text)] hover:bg-[var(--prylo-surface)]"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            onClick={() => scrollByCards("right")}
            aria-label="Scroll stories right"
            className="w-9 h-9 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text)] hover:bg-[var(--prylo-surface)]"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* 9:16 Vertical-styled auto-scrolling multi-banner slider container */}
      <div
        ref={scrollRef}
        className="flex items-stretch gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1"
      >
        {nineSixteenBanners.map((banner) => (
          <button
            key={banner.id}
            type="button"
            onClick={() => navigateTarget(banner.targetType, banner.targetId)}
            className="shrink-0 w-[184px] sm:w-[220px] aspect-[9/12] snap-start relative rounded-2xl overflow-hidden border border-[var(--prylo-border)] bg-[var(--prylo-surface)] text-left group active:scale-[0.98] transition-transform shadow-xs"
          >
            <ProductImage
              src={banner.image}
              alt={banner.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E130B]/95 via-[#2D1E12]/55 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-[11px] font-extrabold tracking-wide mb-1.5 shadow-xs">
                {banner.tag}
              </span>
              <div className="text-base sm:text-[17px] font-extrabold text-white leading-snug line-clamp-2 drop-shadow-sm">
                {banner.title}
              </div>
              <div className="text-xs font-semibold text-[#FDF9F5] mt-1 line-clamp-2 drop-shadow-xs">
                {banner.subtitle}
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
