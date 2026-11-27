import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { ProductImage } from "./ProductImage";

export const HeroCarousel: React.FC = () => {
  const { heroBanners, navigateTarget } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const count = heroBanners.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [count]);

  if (count === 0) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setActiveIndex((prev) => (prev + 1) % count);
      } else {
        setActiveIndex((prev) => (prev - 1 + count) % count);
      }
    }
    touchStartX.current = null;
  };

  const active = heroBanners[safeIndex];

  return (
    <section aria-label="Featured Promotions" className="max-w-5xl mx-auto px-4 pt-2 pb-3">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative rounded-2xl overflow-hidden border border-[var(--prylo-border)] bg-[var(--prylo-surface)] shadow-sm"
      >
        <button
          type="button"
          onClick={() => navigateTarget(active.targetType, active.targetId)}
          className="block w-full text-left relative min-h-[280px] sm:min-h-[320px] aspect-[4/3] sm:aspect-[16/8] overflow-hidden group"
        >
          <ProductImage
            src={active.image}
            alt={active.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E130B]/95 via-[#2D1E12]/60 to-[#2D1E12]/10" />

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col justify-end">
            <span className="inline-block self-start px-3 py-1 rounded-md bg-[#1E130B]/85 border border-[#F7E6D7]/30 backdrop-blur-xs text-[11px] sm:text-xs font-extrabold tracking-wide text-[#F7E6D7] mb-2 shadow-xs">
              {active.kicker}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-[1.15] tracking-tight drop-shadow-sm max-w-xl text-balance">
              {active.title}
            </h1>
            <p className="text-[13.5px] sm:text-[15px] font-semibold text-[#FDF9F5] mt-1.5 max-w-lg line-clamp-2 drop-shadow-xs">
              {active.subtitle}
            </p>
            <div className="mt-3.5 inline-flex items-center gap-2 self-start px-5 py-2.5 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] border border-white/20 text-[var(--prylo-on-primary)] text-xs sm:text-sm font-extrabold shadow-md">
              <span>{active.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
            </div>
          </div>
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
              aria-label="Previous banner"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 text-[#2D1E12] items-center justify-center shadow hover:bg-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
              aria-label="Next banner"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 text-[#2D1E12] items-center justify-center shadow hover:bg-white transition-colors"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
            </button>

            <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-[#2D1E12]/55 backdrop-blur-xs px-2.5 py-1 rounded-full">
              {heroBanners.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIndex ? "w-5 bg-white" : "w-1.5 bg-white/55"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
