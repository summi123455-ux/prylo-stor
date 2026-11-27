import React, { useMemo } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { ProductCard } from "./ProductCard";
import { ProductImage } from "./ProductImage";

interface CategoryViewProps {
  categoryId?: string;
  subCategoryId?: string;
}

export const CategoryView: React.FC<CategoryViewProps> = ({ categoryId, subCategoryId }) => {
  const {
    categories,
    subCategories,
    products,
    heroBanners,
    movingBanners,
    nineSixteenBanners,
    navigate,
    navigateTarget,
  } = useStore();

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const selectedCategory = categoryId
    ? sortedCategories.find((c) => c.id === categoryId)
    : undefined;

  const matchingSubCategories = useMemo(
    () => (selectedCategory ? subCategories.filter((s) => s.categoryId === selectedCategory.id) : []),
    [selectedCategory, subCategories]
  );

  const activeSubCategory = subCategoryId
    ? subCategories.find((s) => s.id === subCategoryId)
    : undefined;

  const filteredProducts = useMemo(() => {
    if (activeSubCategory) {
      return products.filter((p) => p.subCategoryId === activeSubCategory.id);
    }
    if (selectedCategory) {
      return products.filter(
        (p) =>
          p.categoryId === selectedCategory.id ||
          p.dealCategoryIds.includes(selectedCategory.id)
      );
    }
    return products;
  }, [activeSubCategory, products, selectedCategory]);

  const categoryAssignedBanners = useMemo(() => {
    if (!selectedCategory) return [];
    const list = [
      ...heroBanners.map((b) => ({
        id: `hero-${b.id}`,
        title: b.title,
        subtitle: b.subtitle,
        image: b.image,
        categoryId: b.categoryId,
        targetType: b.targetType,
        targetId: b.targetId,
      })),
      ...movingBanners.map((b) => ({
        id: `mov-${b.id}`,
        title: b.title,
        subtitle: b.subtitle,
        image: b.image,
        categoryId: b.categoryId,
        targetType: b.targetType,
        targetId: b.targetId,
      })),
      ...nineSixteenBanners.map((b) => ({
        id: `ns-${b.id}`,
        title: b.title,
        subtitle: b.subtitle,
        image: b.image,
        categoryId: b.categoryId,
        targetType: b.targetType,
        targetId: b.targetId,
      })),
    ];
    return list.filter((b) => b.categoryId === selectedCategory.id);
  }, [heroBanners, movingBanners, nineSixteenBanners, selectedCategory]);

  if (!selectedCategory) {
    return (
      <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-5">
        <div>
          <h1 className="text-xl font-extrabold text-[var(--prylo-text)]">
            Shop by Category
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-[var(--prylo-text-muted)] mt-0.5">
            Explore NaattuMart, Kiddu, Wellness, Craft Chocolates &amp; Seasonal Deals
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {sortedCategories.map((cat) => {
            const catSubs = subCategories.filter((s) => s.categoryId === cat.id);
            const itemCount = products.filter(
              (p) => p.categoryId === cat.id || p.dealCategoryIds.includes(cat.id)
            ).length;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate({ view: "categories", categoryId: cat.id })}
                className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] overflow-hidden text-left hover:border-[var(--prylo-primary)] transition-colors flex flex-col shadow-xs"
              >
                <div className="aspect-square w-full bg-[var(--prylo-surface)] overflow-hidden">
                  <ProductImage src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-[var(--prylo-primary-hover)]">
                      {cat.accentLabel}
                    </div>
                    <h2 className="text-[15.5px] sm:text-base font-bold text-[#140D08] mt-0.5 leading-snug">
                      {cat.name}
                    </h2>
                    {catSubs.length > 0 && (
                      <p className="text-[11px] font-semibold text-[var(--prylo-text-muted)] line-clamp-2 mt-1">
                        {catSubs.map((s) => s.name).join(" · ")}
                      </p>
                    )}
                  </div>
                  <div className="mt-2 pt-2 border-t border-[var(--prylo-border)]/50 flex items-center justify-between text-xs font-extrabold text-[var(--prylo-text)]">
                    <span className="tabular-nums">{itemCount} items</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--prylo-primary)]" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Sub-Categories Quick Directory */}
        <div>
          <h2 className="text-base font-extrabold text-[var(--prylo-text)] mb-2.5">
            All Sub-Categories
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {subCategories.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() =>
                  navigate({
                    view: "categories",
                    categoryId: sub.categoryId,
                    subCategoryId: sub.id,
                  })
                }
                className="p-3.5 rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-left flex items-center justify-between gap-3 hover:border-[var(--prylo-primary)]"
              >
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[var(--prylo-text)] truncate">
                    {sub.name}
                  </div>
                  <div className="text-xs font-semibold text-[var(--prylo-text-muted)] line-clamp-1 mt-0.5">
                    {sub.description}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--prylo-primary)] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-4">
      {/* Category Header */}
      <div className="rounded-2xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold text-[var(--prylo-primary)]">
            {selectedCategory.accentLabel} · {filteredProducts.length} Products
          </div>
          <h1 className="text-xl font-extrabold text-[var(--prylo-text)] truncate">
            {activeSubCategory ? activeSubCategory.name : selectedCategory.name}
          </h1>
          {activeSubCategory && (
            <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-0.5">
              {activeSubCategory.description}
            </p>
          )}
        </div>

        {(activeSubCategory?.pageNumber || selectedCategory.pageNumber) && (
          <button
            type="button"
            onClick={() =>
              navigate({
                view: "page",
                pageNumber: activeSubCategory?.pageNumber || selectedCategory.pageNumber || 1,
              })
            }
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-extrabold text-[var(--prylo-text)] hover:border-[var(--prylo-primary)] whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-[var(--prylo-primary)]" />
            <span>Page {activeSubCategory?.pageNumber || selectedCategory.pageNumber}</span>
          </button>
        )}
      </div>

      {/* Category-Assigned Banners */}
      {categoryAssignedBanners.length > 0 && (
        <div className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-1">
          {categoryAssignedBanners.map((banner) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => navigateTarget(banner.targetType, banner.targetId)}
              className="shrink-0 w-[290px] sm:w-[360px] min-h-[200px] aspect-[16/10] relative rounded-2xl overflow-hidden border border-[var(--prylo-border)] bg-[var(--prylo-surface)] text-left shadow-xs"
            >
              <ProductImage src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E130B]/95 via-[#2D1E12]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <div className="text-base font-extrabold text-white line-clamp-1">{banner.title}</div>
                {banner.subtitle && (
                  <div className="text-xs font-semibold text-[#FDF9F5] line-clamp-1 mt-0.5">
                    {banner.subtitle}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Horizontal Category Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => navigate({ view: "categories" })}
          className="px-3.5 py-2 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text-muted)] whitespace-nowrap shrink-0"
        >
          All Categories
        </button>
        {sortedCategories.map((c) => {
          const isActive = c.id === selectedCategory.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate({ view: "categories", categoryId: c.id })}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? "bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)]"
                  : "bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-[var(--prylo-text)]"
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Sub-Category Filter Tabs */}
      {matchingSubCategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => navigate({ view: "categories", categoryId: selectedCategory.id })}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 ${
              !activeSubCategory
                ? "bg-[var(--prylo-text)] text-white"
                : "bg-[var(--prylo-surface)] text-[var(--prylo-text)]"
            }`}
          >
            All in {selectedCategory.name}
          </button>
          {matchingSubCategories.map((sub) => {
            const isSubActive = activeSubCategory?.id === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() =>
                  navigate({
                    view: "categories",
                    categoryId: selectedCategory.id,
                    subCategoryId: sub.id,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 ${
                  isSubActive
                    ? "bg-[var(--prylo-text)] text-white"
                    : "bg-[var(--prylo-surface)] text-[var(--prylo-text)]"
                }`}
              >
                {sub.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {filteredProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-8 text-center">
          <p className="text-sm font-bold text-[var(--prylo-text)]">
            No products in this sub-category yet.
          </p>
          <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-1">
            Add products anytime from the Master Admin Panel.
          </p>
        </div>
      )}
    </div>
  );
};
