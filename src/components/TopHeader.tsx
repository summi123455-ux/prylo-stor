import React, { useRef, useState } from "react";
import { ArrowLeft, Search, ShoppingBag, X } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { formatWeightShortLabel } from "../utils/weightPricing";
import { ProductImage } from "./ProductImage";

export const TopHeader: React.FC = () => {
  const {
    route,
    canGoBack,
    goBack,
    navigate,
    products,
    categories,
    cart,
    brandLogo,
    showToast,
  } = useStore();

  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [logoImgError, setLogoImgError] = useState(false);
  const tapTimestampsRef = useRef<number[]>([]);
  const singleTapTimerRef = useRef<number | null>(null);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogoTap = () => {
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t <= 1500);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (singleTapTimerRef.current) {
      window.clearTimeout(singleTapTimerRef.current);
      singleTapTimerRef.current = null;
    }

    if (recent.length >= 3) {
      tapTimestampsRef.current = [];
      showToast("Master Admin Panel unlocked");
      navigate({ view: "admin" });
      return;
    }

    if (recent.length === 1 && route.view !== "home") {
      singleTapTimerRef.current = window.setTimeout(() => {
        if (tapTimestampsRef.current.length === 1) {
          navigate({ view: "home" });
        }
      }, 360);
    }
  };

  const trimmed = query.trim().toLowerCase();
  const instantMatches = trimmed
    ? products
        .filter((p) => {
          const cat = categories.find((c) => c.id === p.categoryId)?.name.toLowerCase() || "";
          return (
            p.name.toLowerCase().includes(trimmed) ||
            p.brand.toLowerCase().includes(trimmed) ||
            cat.includes(trimmed) ||
            p.description.toLowerCase().includes(trimmed) ||
            (p.sizes || []).some((s) => s.toLowerCase().includes(trimmed)) ||
            (p.pricingMode === "weight" &&
              ("100g 200g 300g 400g 500g 600g 700g 800g 900g 1kg weight gram".includes(trimmed) ||
                trimmed.endsWith("g")))
          );
        })
        .slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setFocused(false);
    navigate({ view: "search", query: query.trim() });
  };

  const showUploadedLogo = Boolean(brandLogo.imageUrl) && !logoImgError;

  return (
    <header className="sticky top-0 z-30 bg-[var(--prylo-bg)]/95 backdrop-blur-md border-b border-[var(--prylo-border)]">
      <div className="max-w-5xl mx-auto px-3 sm:px-4 h-[68px] sm:h-[74px] flex items-center justify-between gap-2 relative">
        {/* Left: Optional Back + Unclipped Prominent Prylo Logo & Title */}
        <div className="flex items-center gap-1 shrink-0">
          {canGoBack && route.view !== "home" && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="min-w-[38px] min-h-[44px] -ml-1 flex items-center justify-center rounded-xl text-[var(--prylo-text)] hover:bg-[var(--prylo-surface)] active:scale-95 transition-transform shrink-0"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={2.6} />
            </button>
          )}

          <button
            type="button"
            onClick={handleLogoTap}
            aria-label="Prylo home"
            className="min-h-[48px] py-1 pr-1 flex items-center gap-2 text-left select-none touch-manipulation active:scale-[0.98] transition-transform shrink-0"
          >
            {showUploadedLogo && brandLogo.isFullLockup ? (
              <img
                src={brandLogo.imageUrl}
                alt="Prylo"
                referrerPolicy="no-referrer"
                onError={() => setLogoImgError(true)}
                className="h-12 sm:h-14 w-auto max-w-none object-contain object-left mix-blend-multiply [clip-path:inset(2px_0_0_0)] shrink-0"
              />
            ) : (
              <>
                {showUploadedLogo ? (
                  <img
                    src={brandLogo.imageUrl}
                    alt="Prylo logo"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoImgError(true)}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl object-cover shadow-sm border border-[var(--prylo-border)] shrink-0"
                  />
                ) : (
                  <span className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] flex items-center justify-center shadow-sm shrink-0">
                    <svg viewBox="0 0 40 40" className="w-6 h-6 sm:w-7 sm:h-7" fill="none" aria-hidden="true">
                      <path
                        d="M14 13.5C14 10.2 16.7 7.5 20 7.5C23.3 7.5 26 10.2 26 13.5"
                        stroke="white"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M12.5 13.5H21.8C26.2 13.5 29.2 16.2 29.2 20.1C29.2 24 26.2 26.7 21.8 26.7H17.5V31.5C17.5 32.6 16.6 33.5 15.5 33.5H14C12.9 33.5 12 32.6 12 31.5V14C12 13.7 12.2 13.5 12.5 13.5ZM17.5 18.2V22H21.4C23.1 22 24.2 21.2 24.2 20.1C24.2 19 23.1 18.2 21.4 18.2H17.5Z"
                        fill="white"
                      />
                    </svg>
                  </span>
                )}
                <span className="text-[23px] sm:text-[28px] font-extrabold tracking-tight text-[var(--prylo-text)] leading-none whitespace-nowrap shrink-0 pr-0.5">
                  Prylo
                </span>
              </>
            )}
          </button>
        </div>

        {/* Right: Compact Half-Width Search Pill + Far-Right Cart Action */}
        <div className="flex items-center justify-end gap-1.5 flex-1 min-w-0">
          {route.view !== "admin" && (
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex items-center w-full max-w-[144px] sm:max-w-[260px] min-w-[78px]"
            >
              <Search
                className="w-4 h-4 text-[var(--prylo-primary)] absolute left-3 pointer-events-none"
                strokeWidth={2.6}
              />
              <input
                type="search"
                value={query}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 180)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                aria-label="Search Prylo products"
                className="w-full h-10 pl-8.5 pr-7 rounded-full bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs sm:text-sm font-bold text-[var(--prylo-text)] placeholder:text-[var(--prylo-text-muted)] focus:outline-none focus:border-[var(--prylo-primary)] focus:ring-2 focus:ring-[var(--prylo-primary)]/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 w-6 h-6 flex items-center justify-center text-[var(--prylo-text-muted)] hover:text-[var(--prylo-text)]"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                </button>
              )}
            </form>
          )}

          <button
            type="button"
            onClick={() => navigate({ view: "cart" })}
            aria-label="Open Prylo Cart"
            className="relative min-w-[42px] sm:min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[var(--prylo-surface)] border border-[var(--prylo-border)] text-[var(--prylo-text)] hover:border-[var(--prylo-primary)] active:bg-[var(--prylo-primary)] active:text-[var(--prylo-on-primary)] transition-colors shrink-0"
          >
            <ShoppingBag className="w-5 h-5" strokeWidth={2.4} />
            {totalCartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-[10.5px] font-extrabold tabular-nums flex items-center justify-center shadow-xs">
                {totalCartCount > 99 ? "99+" : totalCartCount}
              </span>
            )}
          </button>
        </div>

        {/* Instant Search Results Dropdown */}
        {focused && trimmed.length > 0 && route.view !== "admin" && (
          <div className="absolute left-3 right-3 top-[62px] z-40 rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] shadow-xl overflow-hidden">
            {instantMatches.length > 0 ? (
              <div className="divide-y divide-[var(--prylo-border)]/60">
                {instantMatches.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onMouseDown={() => {
                      setFocused(false);
                      navigate({ view: "product", productId: prod.id });
                    }}
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-[var(--prylo-surface)]/60 transition-colors"
                  >
                    <ProductImage
                      src={prod.image}
                      alt={prod.name}
                      className="w-11 h-11 rounded-lg shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[var(--prylo-text)] truncate">
                        {prod.name}
                      </div>
                      <div className="text-xs font-semibold text-[var(--prylo-text-muted)]">
                        {prod.brand} ·{" "}
                        <span className="tabular-nums font-bold text-[var(--prylo-primary)]">
                          ₹{prod.basePrice}
                          {prod.pricingMode === "weight"
                            ? ` / ${formatWeightShortLabel(prod.baseWeightGrams || 100)}`
                            : ""}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onMouseDown={() => {
                    setFocused(false);
                    navigate({ view: "search", query: query.trim() });
                  }}
                  className="w-full py-2.5 px-4 text-xs font-extrabold text-[var(--prylo-primary)] bg-[var(--prylo-surface)]/60 text-center hover:bg-[var(--prylo-surface)]"
                >
                  View all results for &ldquo;{query.trim()}&rdquo;
                </button>
              </div>
            ) : (
              <div className="p-4 text-sm font-semibold text-[var(--prylo-text-muted)] text-center">
                No matching items found for &ldquo;{query.trim()}&rdquo;.
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
