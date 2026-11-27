import React from "react";
import { Bot, ChevronRight } from "lucide-react";
import { useStore } from "../store/StoreContext";

export const PryloAIBanner: React.FC = () => {
  const { pryloAI, setAIChatOpen } = useStore();

  return (
    <section aria-label="Prylo AI Assistant" className="max-w-5xl mx-auto px-4 py-2">
      <button
        type="button"
        onClick={() => setAIChatOpen(true)}
        className="w-full rounded-2xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left hover:border-[var(--prylo-primary)] active:scale-[0.99] transition-all"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] flex items-center justify-center shrink-0 shadow-xs">
            <Bot className="w-6 h-6" strokeWidth={2.3} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--prylo-text)] truncate">
                {pryloAI.bannerTitle}
              </h2>
            </div>
            <p className="text-xs font-semibold text-[var(--prylo-text-muted)] line-clamp-2 mt-0.5">
              {pryloAI.bannerSubtitle}
            </p>
          </div>
        </div>

        <span className="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold whitespace-nowrap">
          <span>Chat</span>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.8} />
        </span>
      </button>
    </section>
  );
};
