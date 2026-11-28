import React, { useState } from "react";
import { Boxes, Headphones, MessageCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { useStore } from "../store/StoreContext";

type TickerModalType = "service" | "return" | null;

interface TickerItemConfig {
  id: "service" | "return" | "bulk";
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const TICKER_ITEMS: TickerItemConfig[] = [
  { id: "service", label: "24 Hours Customer Service", icon: Headphones },
  { id: "return", label: "Product Return Policy", icon: RotateCcw },
  { id: "bulk", label: "Bulk Orders Available", icon: Boxes },
];

export const AnnouncementTicker: React.FC = () => {
  const { navigate, setAIChatOpen } = useStore();
  const [isPaused, setIsPaused] = useState(false);
  const [activeModal, setActiveModal] = useState<TickerModalType>(null);

  const handleItemClick = (id: TickerItemConfig["id"]) => {
    if (id === "bulk") {
      navigate({ view: "bulk" });
      return;
    }
    setActiveModal(id);
  };

  const renderGroup = (groupKey: string) => (
    <div key={groupKey} className="flex items-center gap-14 sm:gap-16 pr-14 sm:pr-16 shrink-0">
      {TICKER_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <React.Fragment key={`${groupKey}-${item.id}`}>
            <button
              type="button"
              onClick={() => handleItemClick(item.id)}
              className="inline-flex items-center gap-2 py-2.5 text-[12.5px] sm:text-[13px] font-medium text-[#2D1E12] hover:text-[#B46928] active:text-[#96531B] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5 text-[#B46928] shrink-0" strokeWidth={2.2} />
              <span>{item.label}</span>
            </button>
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-[#B46928]/65 shrink-0"
            />
          </React.Fragment>
        );
      })}
    </div>
  );

  return (
    <>
      <div
        role="region"
        aria-label="Store announcements"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        onTouchCancel={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className="w-full bg-[var(--prylo-surface)]/80 border-b border-[var(--prylo-border)] overflow-hidden select-none"
      >
        <div className={`prylo-marquee-track ${isPaused ? "is-paused" : ""}`}>
          {/* Two identical halves so translate3d(-50%) wraps seamlessly on any screen width */}
          <div className="flex items-center shrink-0">
            {renderGroup("a1")}
            {renderGroup("a2")}
          </div>
          <div className="flex items-center shrink-0" aria-hidden="true">
            {renderGroup("b1")}
            {renderGroup("b2")}
          </div>
        </div>
      </div>

      {/* Info Modal for Customer Service or Product Return Policy */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-[#140D08]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              activeModal === "service"
                ? "24 Hours Customer Service"
                : "Product Return Policy"
            }
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FDF9F5] border border-[var(--prylo-border)] p-5 sm:p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] text-[#B46928] flex items-center justify-center shrink-0">
                  {activeModal === "service" ? (
                    <Headphones className="w-5 h-5" strokeWidth={2.3} />
                  ) : (
                    <RotateCcw className="w-5 h-5" strokeWidth={2.3} />
                  )}
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#140D08]">
                    {activeModal === "service"
                      ? "24 Hours Customer Service"
                      : "Product Return Policy"}
                  </h2>
                  <p className="text-xs font-semibold text-[#6E5644]">
                    {activeModal === "service"
                      ? "Round-the-clock Kerala store support"
                      : "Hassle-free 7-day returns & exchanges"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-[var(--prylo-surface)] text-[#2D1E12] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={2.4} />
              </button>
            </div>

            {activeModal === "service" ? (
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-medium text-[#2D1E12] leading-relaxed">
                  Our Kerala support desk is available 24/7 for order tracking, custom gram-weight requests (100g–1kg), product details, and wholesale inquiries across all 14 districts.
                </p>
                <div className="rounded-xl bg-[var(--prylo-surface)]/75 border border-[var(--prylo-border)] p-3 text-xs font-bold text-[#2D1E12] flex items-center justify-between">
                  <span>WhatsApp Support Desk</span>
                  <span className="text-[#B46928] tabular-nums">+91 8779547288</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <a
                    href="https://wa.me/918779547288?text=Hello%20Prylo%20Support%2C%20I%20need%20help%20with%20an%20order."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-11 px-4 rounded-xl bg-[#B46928] hover:bg-[#96531B] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={2.3} />
                    <span>Chat on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      setAIChatOpen(true);
                    }}
                    className="flex-1 h-11 px-4 rounded-xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] text-[#2D1E12] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-[#B46928]" strokeWidth={2.3} />
                    <span>Ask Prylo AI</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <ul className="space-y-2 text-xs sm:text-sm font-medium text-[#2D1E12] leading-relaxed">
                  <li>• 7-day easy return on unopened Nattu Mart masalas, Real Wayanad Honey, wellness balms &amp; oils, and gift boxes if damaged or incorrect.</li>
                  <li>• Prompt replacement support for portable lighters with manufacturing defects within 7 days of delivery.</li>
                  <li>• Refunds credited within 3–5 business days to your original UPI or payment mode.</li>
                </ul>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      navigate({ view: "account", section: "refund" });
                    }}
                    className="flex-1 h-11 px-4 rounded-xl bg-[#B46928] hover:bg-[#96531B] text-white text-xs sm:text-sm font-extrabold"
                  >
                    View Full Return Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-11 px-4 rounded-xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] text-[#2D1E12] text-xs sm:text-sm font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
