import React from "react";
import { Home, LayoutGrid, PlayCircle, ShoppingBag, User } from "lucide-react";
import { useStore } from "../store/StoreContext";

export const BottomNav: React.FC = () => {
  const { route, navigate, cart } = useStore();
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const items = [
    {
      id: "home" as const,
      label: "Home",
      icon: Home,
      active: route.view === "home",
      onClick: () => navigate({ view: "home" }),
    },
    {
      id: "categories" as const,
      label: "Categories",
      icon: LayoutGrid,
      active: route.view === "categories" || route.view === "page",
      onClick: () => navigate({ view: "categories" }),
    },
    {
      id: "videos" as const,
      label: "Prylo",
      icon: PlayCircle,
      active: route.view === "videos",
      onClick: () => navigate({ view: "videos" }),
    },
    {
      id: "cart" as const,
      label: "Cart",
      icon: ShoppingBag,
      active: route.view === "cart",
      badge: totalCount,
      onClick: () => navigate({ view: "cart" }),
    },
    {
      id: "account" as const,
      label: "Account",
      icon: User,
      active: route.view === "account",
      onClick: () => navigate({ view: "account", section: "overview" }),
    },
  ];

  return (
    <nav
      aria-label="Primary Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--prylo-card)]/95 backdrop-blur-md border-t border-[var(--prylo-border)] pb-safe"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-5 h-16 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 transition-colors ${
                item.active
                  ? "text-[var(--prylo-primary)]"
                  : "text-[var(--prylo-text-muted)] hover:text-[var(--prylo-text)]"
              }`}
            >
              <div className="relative">
                <Icon
                  className="w-5 h-5"
                  strokeWidth={item.active ? 2.6 : 2}
                  fill={item.active ? "currentColor" : "none"}
                  fillOpacity={item.active ? 0.14 : 0}
                />
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-[10px] font-extrabold tabular-nums flex items-center justify-center shadow-xs">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10.5px] sm:text-[11px] leading-none mt-1 whitespace-nowrap truncate max-w-full ${
                  item.active ? "font-extrabold" : "font-semibold"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
