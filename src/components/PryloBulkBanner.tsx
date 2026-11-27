import React from "react";
import { ArrowRight, Boxes } from "lucide-react";
import { useStore } from "../store/StoreContext";

export const PryloBulkBanner: React.FC = () => {
  const { bulkProgram, navigate } = useStore();

  return (
    <section aria-label="Prylo Bulk Program" className="max-w-5xl mx-auto px-4 pt-1 pb-3">
      <button
        type="button"
        onClick={() => navigate({ view: "bulk" })}
        className="w-full rounded-2xl bg-gradient-to-br from-[#B46928] via-[#96531B] to-[#3B2413] border border-[#EAD5C3]/40 p-4 sm:p-5 text-left shadow-md hover:shadow-lg active:scale-[0.99] transition-all relative overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 relative z-10">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF9F5] text-[#96531B] flex items-center justify-center shrink-0 shadow-sm border border-[#F7E6D7]">
              <Boxes className="w-6 h-6" strokeWidth={2.4} />
            </div>

            <div className="min-w-0">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#2D1E12]/70 border border-[#F7E6D7]/35 text-[10.5px] sm:text-[11px] font-extrabold tracking-wide text-[#F7E6D7] mb-1">
                {bulkProgram.badgeText}
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-snug">
                {bulkProgram.bannerTitle}
              </h2>
              <p className="text-xs sm:text-[13.5px] font-bold text-[#F7E6D7] mt-0.5 leading-snug">
                {bulkProgram.bannerSubtitle}
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FDF9F5] text-[#2D1E12] text-xs sm:text-sm font-extrabold shadow-sm whitespace-nowrap">
            <span>{bulkProgram.ctaLabel}</span>
            <ArrowRight className="w-4 h-4 text-[#B46928]" strokeWidth={2.7} />
          </span>
        </div>
      </button>
    </section>
  );
};
