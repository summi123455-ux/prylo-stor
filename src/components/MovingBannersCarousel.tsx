import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { ProductImage } from "./ProductImage";

export const MovingBannersCarousel: React.FC = () => {
  const { movingBanners, navigateTarget } = useStore();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = movingBanners.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  const scrollToSlide = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const targetIdx = ((idx % count) + count) % count;
      setActiveIndex(targetIdx);
      track.scrollTo({
        left: targetIdx * track.clientWidth,
        behavior: "smooth",
      });
    },
    [count]
  );

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      scrollToSlide(safeIndex + 1);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [count, isPaused, safeIndex, scrollToSlide]);

  if (count === 0) return null;

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const nextIdx = Math.round(track.scrollLeft / track.clientWidth);
    if (nextIdx !== safeIndex && nextIdx >= 0 && nextIdx < count) {
      setActiveIndex(nextIdx);
    }
  };

  return (
    <section
      aria-label="Moving Promotional Banners"
      className="max-w-5xl mx-auto px-4 py-3"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => window.setTimeout(() => setIsPaused(false), 3000)}
    >
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-[17px] sm:text-xl font-extrabold tracking-tight text-[var(--prylo-text)] leading-tight">
            Featured Highlights
          </h2>
          <p className="text-xs sm:text-[13px] font-semibold text-[var(--prylo-text-muted)]">
            Auto-scrolling collections · Swipe to explore
          </p>
        </div>

        {count > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollToSlide(safeIndex - 1)}
              aria-label="Previous highlight banner"
              className="w-9 h-9 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text)] hover:bg-[var(--prylo-surface)]"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(safeIndex + 1)}
              aria-label="Next highlight banner"
              className="w-9 h-9 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text)] hover:bg-[var(--prylo-surface)]"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-[var(--prylo-border)] bg-[var(--prylo-surface)] shadow-sm">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth"
        >
          {movingBanners.map((banner) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => navigateTarget(banner.targetType, banner.targetId)}
              className="w-full shrink-0 snap-center text-left relative min-h-[240px] sm:min-h-[280px] aspect-[5/4] sm:aspect-[16/7] overflow-hidden group"
            >
              <ProductImage
                src={banner.image}
                alt={banner.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E130B]/95 via-[#2D1E12]/60 to-[#2D1E12]/10" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="inline-block px-2.5 py-1 rounded-md bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-[11px] sm:text-xs font-extrabold tracking-wide mb-1.5 shadow-xs">
                    {banner.kicker}
                  </span>
                  <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug line-clamp-2 drop-shadow-sm">
                    {banner.title}
                  </h3>
                  <p className="text-[13px] sm:text-sm font-semibold text-[#FDF9F5] mt-1 line-clamp-2 drop-shadow-xs">
                    {banner.subtitle}
                  </p>
                </div>

                <span className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--prylo-card)] text-[#140D08] text-xs sm:text-sm font-extrabold shadow-md">
                  <span>{banner.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 text-[var(--prylo-primary)]" strokeWidth={2.6} />
                </span>
              </div>
            </button>
          ))}
        </div>

        {count > 1 && (
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 bg-[#1E130B]/70 backdrop-blur-xs px-2.5 py-1 rounded-full">
            {movingBanners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Highlight slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === safeIndex ? "w-5 bg-white" : "w-1.5 bg-white/55"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
