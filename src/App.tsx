import React from "react";
import { StoreProvider, useStore } from "./store/StoreContext";
import { ThemeManager } from "./components/ThemeManager";
import { TopHeader } from "./components/TopHeader";
import { BottomNav } from "./components/BottomNav";
import { HomeView } from "./components/HomeView";
import { CategoryView } from "./components/CategoryView";
import { ProductDetailView } from "./components/ProductDetailView";
import { DynamicPageView } from "./components/DynamicPageView";
import { CartCheckoutView } from "./components/CartCheckoutView";
import { AccountView } from "./components/AccountView";
import { SearchView } from "./components/SearchView";
import { AdminPanel } from "./components/AdminPanel";
import { PryloAIChatModal } from "./components/PryloAIChatModal";
import { PryloVideosView } from "./components/PryloVideosView";
import { PryloBulkView } from "./components/PryloBulkView";
import { ModuleErrorBoundary } from "./components/ModuleErrorBoundary";

const PryloShell: React.FC = () => {
  const { route, navigate, toastMessage } = useStore();
  const resetToHome = () => navigate({ view: "home" });

  return (
    <div className="min-h-screen bg-[var(--prylo-bg)] text-[var(--prylo-text)] flex flex-col">
      <ThemeManager />

      <ModuleErrorBoundary sectionName="Header" onResetRoute={resetToHome}>
        <TopHeader />
      </ModuleErrorBoundary>

      <main className="flex-1">
        <ModuleErrorBoundary
          key={route.view}
          sectionName={route.view}
          onResetRoute={resetToHome}
        >
          {route.view === "home" && <HomeView />}
          {route.view === "categories" && (
            <CategoryView
              categoryId={route.categoryId}
              subCategoryId={route.subCategoryId}
            />
          )}
          {route.view === "videos" && <PryloVideosView />}
          {route.view === "bulk" && <PryloBulkView />}
          {route.view === "product" && <ProductDetailView productId={route.productId} />}
          {route.view === "page" && <DynamicPageView pageNumber={route.pageNumber} />}
          {route.view === "cart" && <CartCheckoutView />}
          {route.view === "account" && <AccountView section={route.section} />}
          {route.view === "search" && <SearchView query={route.query} />}
          {route.view === "admin" && <AdminPanel />}
        </ModuleErrorBoundary>
      </main>

      <BottomNav />

      <ModuleErrorBoundary sectionName="Prylo AI Chat" onResetRoute={resetToHome}>
        <PryloAIChatModal />
      </ModuleErrorBoundary>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[var(--prylo-text)] text-white text-xs font-extrabold shadow-lg whitespace-nowrap pointer-events-none"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <PryloShell />
    </StoreProvider>
  );
}
