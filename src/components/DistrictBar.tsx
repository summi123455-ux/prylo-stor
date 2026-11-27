import React from "react";
import { Check, ChevronDown, MapPin, Truck, X } from "lucide-react";
import { useStore } from "../store/StoreContext";

export const DistrictBar: React.FC = () => {
  const {
    districts,
    selectedDistrict,
    setSelectedDistrictId,
    isDistrictModalOpen,
    setDistrictModalOpen,
    showToast,
  } = useStore();

  return (
    <>
      <div className="bg-[var(--prylo-surface)] border-b border-[var(--prylo-border)]">
        <div className="max-w-5xl mx-auto px-4">
          <button
            type="button"
            onClick={() => setDistrictModalOpen(true)}
            className="w-full min-h-[44px] py-2 flex items-center justify-between gap-2 text-left"
          >
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-[var(--prylo-primary)] shrink-0" strokeWidth={2.6} />
              <div className="text-[12.5px] sm:text-sm font-bold text-[var(--prylo-text)] truncate">
                Delivering across all 14 Districts of Kerala ·{" "}
                <span className="text-[var(--prylo-primary-hover)] font-extrabold">
                  {selectedDistrict.name}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11.5px] sm:text-xs font-bold text-[var(--prylo-text)]/80 whitespace-nowrap">
                {selectedDistrict.available ? selectedDistrict.deliveryEta : "Paused"}
              </span>
              <ChevronDown className="w-4 h-4 text-[var(--prylo-text)]" strokeWidth={2.5} />
            </div>
          </button>
        </div>
      </div>

      {isDistrictModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setDistrictModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[var(--prylo-bg)] rounded-t-3xl sm:rounded-2xl border border-[var(--prylo-border)] max-h-[82vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[var(--prylo-border)] rounded-full mx-auto mt-3 sm:hidden" />
            <div className="px-5 py-4 border-b border-[var(--prylo-border)] flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[var(--prylo-text)]">
                  Select Kerala Delivery District
                </h2>
                <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-0.5">
                  Delivering across all 14 Districts of Kerala
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDistrictModalOpen(false)}
                aria-label="Close district selector"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--prylo-text)] hover:bg-[var(--prylo-surface)]"
              >
                <X className="w-5 h-5" strokeWidth={2.4} />
              </button>
            </div>

            <div className="overflow-y-auto p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {districts.map((d) => {
                const isSelected = d.id === selectedDistrict.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedDistrictId(d.id);
                      setDistrictModalOpen(false);
                      showToast(`Delivery set to ${d.name} (${d.deliveryEta})`);
                    }}
                    className={`min-h-[56px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? "bg-[var(--prylo-surface)] border-[var(--prylo-primary)]"
                        : "bg-[var(--prylo-card)] border-[var(--prylo-border)] hover:bg-[var(--prylo-surface)]/50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[var(--prylo-text)] truncate">
                        {d.name}
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--prylo-text-muted)] flex items-center gap-1.5">
                        <Truck className="w-3 h-3 text-[var(--prylo-primary)] shrink-0" />
                        <span>
                          {d.available
                            ? `${d.deliveryEta} · Free ≥ ₹${d.freeDeliveryAbove}`
                            : "Temporarily unavailable"}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-6 h-6 rounded-full bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
