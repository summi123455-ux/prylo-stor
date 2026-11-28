import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Heart, MapPin, Minus, Plus, Scale, ShoppingBag, Truck } from "lucide-react";
import { useStore } from "../store/StoreContext";
import {
  calculateWeightPricing,
  formatWeightFullLabel,
  formatWeightShortLabel,
  getEnabledWeightOptions,
} from "../utils/weightPricing";
import { ProductImage } from "./ProductImage";

interface ProductDetailViewProps {
  productId: string;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ productId }) => {
  const {
    products,
    categories,
    subCategories,
    selectedDistrict,
    setDistrictModalOpen,
    wishlistIds,
    toggleWishlist,
    addToCart,
    navigate,
  } = useStore();

  const product = products.find((p) => p.id === productId);

  const enabledWeightOptions = useMemo(() => {
    if (!product || product.pricingMode !== "weight") return [];
    return getEnabledWeightOptions(product);
  }, [product]);

  const defaultGrams = useMemo(() => {
    if (enabledWeightOptions.length === 0) return 100;
    const preferred = product?.baseWeightGrams || 200;
    return (
      enabledWeightOptions.find((opt) => opt.grams === preferred)?.grams ??
      enabledWeightOptions[0].grams
    );
  }, [enabledWeightOptions, product?.baseWeightGrams]);

  const [grams, setGrams] = useState<number>(defaultGrams);
  const [gramInput, setGramInput] = useState<string>(String(defaultGrams));
  const [selectedSize, setSelectedSize] = useState<string>(
    product?.sizes?.[0] || "5-6 Yrs"
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colors?.[0] || ""
  );
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product?.variants?.[0] || ""
  );
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    setGrams(defaultGrams);
    setGramInput(String(defaultGrams));
    setSelectedSize(product?.sizes?.[0] || "5-6 Yrs");
    setSelectedColor(product?.colors?.[0] || "");
    setSelectedVariant(product?.variants?.[0] || "");
    setQuantity(1);
  }, [product?.id, defaultGrams]);

  const category = categories.find((c) => c.id === product?.categoryId);
  const subCategory = subCategories.find((s) => s.id === product?.subCategoryId);

  const livePricing = useMemo(() => {
    if (!product) return { price: 0, mrp: 0, savings: 0, pct: 0 };
    if (product.pricingMode === "weight") {
      return calculateWeightPricing(product, grams);
    }
    const price = product.basePrice;
    const mrp = product.mrp;
    const savings = Math.max(0, mrp - price);
    const pct = mrp > 0 ? Math.round((savings / mrp) * 100) : 0;
    return { price, mrp, savings, pct };
  }, [grams, product]);

  if (!product) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center">
        <p className="text-base font-extrabold text-[var(--prylo-text)]">Product not found.</p>
        <button
          type="button"
          onClick={() => navigate({ view: "home" })}
          className="mt-4 px-5 py-2.5 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-sm font-extrabold"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);

  const handleGramInputChange = (val: string) => {
    setGramInput(val);
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(1000, Math.max(100, parsed));
      setGrams(clamped);
    }
  };

  const handleGramBlur = () => {
    const parsed = parseInt(gramInput, 10);
    const clamped = Number.isNaN(parsed)
      ? defaultGrams
      : Math.min(1000, Math.max(100, parsed));
    setGrams(clamped);
    setGramInput(String(clamped));
  };

  const handlePresetClick = (g: number) => {
    setGrams(g);
    setGramInput(String(g));
  };

  const handleAddToCart = () => {
    const variantParts: string[] = [];
    if (product.pricingMode === "weight") {
      variantParts.push(formatWeightFullLabel(grams));
    }
    if (product.pricingMode === "kids_dress" && selectedSize) {
      variantParts.push(`Size: ${selectedSize}`);
    }
    if (selectedColor) {
      variantParts.push(selectedColor);
    }
    if (selectedVariant) {
      variantParts.push(selectedVariant);
    }

    addToCart({
      productId: product.id,
      quantity,
      selectedWeightGrams: product.pricingMode === "weight" ? grams : undefined,
      selectedSize: product.pricingMode === "kids_dress" ? selectedSize : undefined,
      selectedColor: selectedColor || undefined,
      selectedVariant: selectedVariant || undefined,
      unitPrice: livePricing.price,
      unitMrp: livePricing.mrp,
      variantLabel: variantParts.join(" · ") || "Standard Pack",
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-3 pb-28">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Product Image Column */}
        <div className="lg:col-span-6">
          <div className="relative rounded-2xl overflow-hidden bg-[var(--prylo-card)] border border-[var(--prylo-border)] aspect-[4/3]">
            <ProductImage src={product.image} alt={product.name} className="w-full h-full" />
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/95 border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-primary)] shadow-sm active:scale-95 transition-transform"
            >
              <Heart
                className="w-5 h-5"
                strokeWidth={2.4}
                fill={isWishlisted ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>

        {/* Purchase & Calculator Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--prylo-text-muted)]">
              <span>
                {product.brand}
                {category ? ` · ${category.name}` : ""}
                {subCategory ? ` / ${subCategory.name}` : ""}
              </span>
              <span className="tabular-nums">Page {product.pageNumber}</span>
            </div>

            <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[var(--prylo-text)] leading-tight tracking-tight">
              {product.name}
            </h1>

            {/* Price / MRP / Savings Breakdown */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-[var(--prylo-surface)]/80 border border-[var(--prylo-border)] space-y-1.5">
              <div className="flex items-center flex-wrap gap-2">
                {livePricing.pct > 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold tracking-tight">
                    -{livePricing.pct}% OFF
                  </span>
                )}
                <span className="inline-flex items-baseline tabular-nums text-[var(--prylo-text)]">
                  <span className="text-lg font-extrabold relative -top-1.5 mr-0.5">₹</span>
                  <span className="text-[30px] sm:text-[32px] font-extrabold leading-none tracking-tight">
                    {livePricing.price}
                  </span>
                </span>
                {livePricing.savings > 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#EAF6EE] border border-[#B7E1C4] text-xs font-extrabold text-[#155734] tabular-nums">
                    Save ₹{livePricing.savings}
                  </span>
                )}
              </div>

              {livePricing.mrp > livePricing.price && (
                <div className="text-xs sm:text-[13px] font-bold text-[var(--prylo-text-muted)] tabular-nums">
                  M.R.P.:{" "}
                  <span className="line-through decoration-2">₹{livePricing.mrp}</span>
                  <span className="ml-2 text-[11.5px] font-semibold">
                    (Inclusive of all taxes)
                  </span>
                </div>
              )}

              <div className="pt-1 flex items-center flex-wrap gap-x-3 gap-y-1 text-xs font-extrabold">
                <span
                  className={
                    product.inStock ? "text-[#155734]" : "text-[#B3261E]"
                  }
                >
                  {product.inStock
                    ? `In Stock (${product.stockCount} available)`
                    : "Currently Out of Stock"}
                </span>
                {product.pricingMode === "weight" && (
                  <span className="text-[var(--prylo-text)] tabular-nums">
                    Selected: {formatWeightFullLabel(grams)} · ₹{product.basePrice}/
                    {formatWeightShortLabel(product.baseWeightGrams || 100)} base
                  </span>
                )}
              </div>
            </div>

            {/* Dynamic Weight Calculator (All Weights: 100g to 1kg) */}
            {product.pricingMode === "weight" && (
              <div className="p-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--prylo-text)]">
                    <Scale className="w-4 h-4 text-[var(--prylo-primary)]" strokeWidth={2.5} />
                    <span>Select Pack Weight</span>
                  </div>
                  <span className="text-xs font-bold text-[var(--prylo-primary)] tabular-nums">
                    100g – 1kg
                  </span>
                </div>

                {/* All Enabled Gram Weight Chips (100g, 200g, 300g, ..., 1kg) */}
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {enabledWeightOptions.map((opt) => {
                    const active = grams === opt.grams;
                    return (
                      <button
                        key={opt.grams}
                        type="button"
                        onClick={() => handlePresetClick(opt.grams)}
                        className={`min-h-[48px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center border transition-colors ${
                          active
                            ? "bg-[var(--prylo-primary)] border-[var(--prylo-primary)] text-[var(--prylo-on-primary)] shadow-xs"
                            : "bg-[var(--prylo-card)] border-[var(--prylo-border)] text-[var(--prylo-text)] hover:border-[var(--prylo-primary)]"
                        }`}
                      >
                        <span className="text-[12px] font-extrabold tabular-nums leading-tight">
                          {opt.label}
                        </span>
                        <span
                          className={`text-[10.5px] font-bold tabular-nums leading-tight mt-0.5 ${
                            active ? "text-[#FDF9F5]" : "text-[var(--prylo-text-muted)]"
                          }`}
                        >
                          ₹{opt.price}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Direct Gram Input + Touch Slider */}
                <div className="flex items-center gap-3 pt-1">
                  <div className="flex-1">
                    <input
                      type="range"
                      min={100}
                      max={1000}
                      step={100}
                      value={grams}
                      onChange={(e) => handlePresetClick(Number(e.target.value))}
                      aria-label="Adjust weight in grams"
                      className="w-full accent-[var(--prylo-primary)] cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-[var(--prylo-text-muted)] tabular-nums">
                      <span>100g</span>
                      <span>500g</span>
                      <span>1kg</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min={100}
                      max={1000}
                      step={10}
                      value={gramInput}
                      onChange={(e) => handleGramInputChange(e.target.value)}
                      onBlur={handleGramBlur}
                      aria-label="Enter custom grams between 100 and 1000"
                      className="w-20 h-11 px-2.5 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-sm font-extrabold tabular-nums text-[var(--prylo-text)] text-center focus:outline-none focus:ring-2 focus:ring-[var(--prylo-primary)]"
                    />
                    <span className="text-xs font-extrabold text-[var(--prylo-text-muted)]">g</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--prylo-border)]/70 text-xs font-extrabold text-[var(--prylo-text)]">
                  <span>Price for {formatWeightFullLabel(grams)}:</span>
                  <span className="text-base tabular-nums text-[var(--prylo-primary)]">
                    ₹{livePricing.price}
                  </span>
                </div>
              </div>
            )}

            {/* Kids Dress Age Size Selector (5-12 Yrs) */}
            {product.pricingMode === "kids_dress" && product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[var(--prylo-text)]">
                  Select Kids Age Size (5–12 Yrs)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {product.sizes.map((sz) => {
                    const active = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-h-[44px] px-3 rounded-xl text-xs font-extrabold border transition-colors ${
                          active
                            ? "bg-[var(--prylo-primary)] border-[var(--prylo-primary)] text-[var(--prylo-on-primary)]"
                            : "bg-[var(--prylo-card)] border-[var(--prylo-border)] text-[var(--prylo-text)]"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color Options */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[var(--prylo-text)]">
                  Color: <span className="text-[var(--prylo-primary)]">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((clr) => {
                    const active = selectedColor === clr;
                    return (
                      <button
                        key={clr}
                        type="button"
                        onClick={() => setSelectedColor(clr)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                          active
                            ? "bg-[var(--prylo-surface)] border-[var(--prylo-primary)] text-[var(--prylo-text)] font-extrabold"
                            : "bg-[var(--prylo-card)] border-[var(--prylo-border)] text-[var(--prylo-text-muted)]"
                        }`}
                      >
                        {clr}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Standard Pack / Variant Options */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[var(--prylo-text)]">
                  Select Pack / Option
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const active = selectedVariant === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ${
                          active
                            ? "bg-[var(--prylo-primary)] border-[var(--prylo-primary)] text-[var(--prylo-on-primary)]"
                            : "bg-[var(--prylo-card)] border-[var(--prylo-border)] text-[var(--prylo-text)]"
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Kerala District Delivery Note */}
            <button
              type="button"
              onClick={() => setDistrictModalOpen(true)}
              className="w-full p-3 rounded-xl bg-[var(--prylo-surface)]/55 border border-[var(--prylo-border)] flex items-center justify-between gap-2 text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Truck className="w-4 h-4 text-[var(--prylo-primary)] shrink-0" strokeWidth={2.5} />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[var(--prylo-text)] truncate">
                    Delivering to {selectedDistrict.name} ({selectedDistrict.deliveryEta})
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--prylo-text-muted)]">
                    Free delivery on orders ≥ ₹{selectedDistrict.freeDeliveryAbove}
                  </div>
                </div>
              </div>
              <MapPin className="w-4 h-4 text-[var(--prylo-primary)] shrink-0" />
            </button>

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center rounded-xl border border-[var(--prylo-border)] bg-[var(--prylo-bg)] h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center text-[var(--prylo-text)]"
                >
                  <Minus className="w-4 h-4" strokeWidth={2.6} />
                </button>
                <span className="w-8 text-center text-sm font-extrabold tabular-nums text-[var(--prylo-text)]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center text-[var(--prylo-text)]"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.6} />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleAddToCart}
                className="flex-1 h-12 px-4 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] disabled:opacity-50 text-[var(--prylo-on-primary)] font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={2.5} />
                <span className="tabular-nums">
                  Add to Cart · ₹{livePricing.price * quantity}
                </span>
              </button>
            </div>
          </div>

          {/* Highlights & Description */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[var(--prylo-text)]">
              Product Highlights
            </h2>
            <ul className="space-y-2">
              {product.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-[var(--prylo-text)]">
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--prylo-primary)] shrink-0 mt-0.5"
                    strokeWidth={2.5}
                  />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs sm:text-sm font-medium text-[var(--prylo-text-muted)] leading-relaxed pt-2 border-t border-[var(--prylo-border)]/60">
              {product.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
