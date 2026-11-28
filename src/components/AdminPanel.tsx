import React, { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { IMG, INITIAL_BRAND_LOGO } from "../data/seedData";
import { useStore } from "../store/StoreContext";
import { compressImageFile } from "../utils/imageUpload";
import {
  buildDefaultWeightOptions,
  formatWeightShortLabel,
  resolveProductWeightOptions,
  resolveWeightOptionsFromValues,
} from "../utils/weightPricing";
import { AdminImagePicker } from "./AdminImagePicker";
import {
  BannerTargetType,
  BulkProductSlab,
  Category,
  DynamicPageConfig,
  HeroBanner,
  MovingBanner,
  NineSixteenBanner,
  PricingMode,
  Product,
  PryloVideoItem,
  SubCategory,
} from "../types/store";

type AdminTab =
  | "products"
  | "categories"
  | "banners"
  | "videos"
  | "vertical"
  | "bulk"
  | "ai"
  | "districts"
  | "theme";

const PRESET_IMAGES = [
  { label: "Nattu Mart Masalas Hero", url: IMG.nattuMasalaHero },
  { label: "Masala Spices", url: IMG.masalaSpices },
  { label: "Real Wayanad Honey", url: IMG.wayanadHoney },
  { label: "Gold Bar Lighter", url: IMG.goldLighter },
  { label: "Stainless Match Lighter", url: IMG.steelLighter },
  { label: "Gift Chocolate", url: IMG.giftChocolate },
  { label: "Wangprom Phlai Balm", url: IMG.wangpromBalm },
  { label: "Siang Pure Oil", url: IMG.siangOil },
];

export const AdminPanel: React.FC = () => {
  const {
    products,
    categories,
    subCategories,
    heroBanners,
    movingBanners,
    nineSixteenBanners,
    verticalCardProductIds,
    allProductsCardIds,
    districts,
    pryloAI,
    videos,
    bulkProgram,
    bulkInquiries,
    brandLogo,
    theme,
    getPageConfig,
    upsertProduct,
    deleteProduct,
    upsertCategory,
    deleteCategory,
    upsertSubCategory,
    deleteSubCategory,
    upsertHeroBanner,
    deleteHeroBanner,
    upsertMovingBanner,
    deleteMovingBanner,
    upsertNineSixteenBanner,
    deleteNineSixteenBanner,
    setVerticalCardProductIds,
    setAllProductsCardIds,
    upsertDynamicPage,
    updateDistrict,
    updatePryloAI,
    upsertVideo,
    deleteVideo,
    updateBulkProgram,
    upsertBulkSlab,
    deleteBulkSlab,
    updateBulkInquiryStatus,
    updateBrandLogo,
    updateTheme,
    resetAllStoreData,
    navigate,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>("products");
  const productFormRef = useRef<HTMLFormElement | null>(null);
  const movingFormRef = useRef<HTMLDivElement | null>(null);
  const heroFormRef = useRef<HTMLDivElement | null>(null);
  const nsFormRef = useRef<HTMLDivElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState<Product>({
    id: "",
    name: "",
    brand: "Nattu Mart",
    categoryId: categories[0]?.id || "nattu-mart",
    subCategoryId: subCategories[0]?.id || "nattu-masalas",
    dealCategoryIds: [],
    pricingMode: "weight",
    basePrice: 199,
    mrp: 199,
    baseWeightGrams: 300,
    weightOptions: buildDefaultWeightOptions(199, 199, 300),
    inStock: true,
    stockCount: 50,
    image: IMG.masalaSpices,
    shortTag: "",
    highlights: ["Freshly packed in Kerala"],
    description: "",
    colors: [],
    sizes: [],
    variants: [],
    pageNumber: 1,
  });

  // Category & Page Form State
  const [catName, setCatName] = useState("");
  const [catAccent, setCatAccent] = useState("Curated");
  const [catImage, setCatImage] = useState(IMG.masalaSpices);
  const [subName, setSubName] = useState("");
  const [subCatId, setSubCatId] = useState(categories[0]?.id || "nattu-mart");
  const [subDesc, setSubDesc] = useState("");
  const [pageNumEdit, setPageNumEdit] = useState<number>(1);
  const [pageDraft, setPageDraft] = useState<DynamicPageConfig>(() => getPageConfig(1));

  // Banner Form State
  const [editingHeroId, setEditingHeroId] = useState<string | null>(null);
  const [heroForm, setHeroForm] = useState<HeroBanner>({
    id: "",
    kicker: "Prylo Spotlight",
    title: "",
    subtitle: "",
    ctaLabel: "Shop Now",
    image: IMG.nattuMasalaHero,
    categoryId: "all",
    targetType: "category",
    targetId: "nattu-mart",
  });
  const [editingMovingId, setEditingMovingId] = useState<string | null>(null);
  const [movingForm, setMovingForm] = useState<MovingBanner>({
    id: "",
    kicker: "Featured Deal",
    title: "",
    subtitle: "",
    ctaLabel: "Explore",
    image: IMG.wayanadHoney,
    categoryId: "all",
    targetType: "category",
    targetId: "this-week",
  });
  const [editingNsId, setEditingNsId] = useState<string | null>(null);
  const [nsForm, setNsForm] = useState<NineSixteenBanner>({
    id: "",
    tag: "Featured",
    title: "",
    subtitle: "",
    image: IMG.giftChocolate,
    categoryId: "all",
    targetType: "category",
    targetId: "prylo-trend",
  });

  // Prylo AI Form State
  const [aiDraft, setAiDraft] = useState(pryloAI);
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  // Video Form State
  const [videoForm, setVideoForm] = useState<PryloVideoItem>({
    id: "",
    title: "",
    subtitle: "",
    duration: "0:45",
    thumbnail: IMG.wayanadHoney,
    videoUrl: "",
    targetType: "product",
    targetId: "prod-real-wayanad-honey",
  });

  // Bulk Program Form State
  const [bulkCopyDraft, setBulkCopyDraft] = useState({
    badgeText: bulkProgram.badgeText,
    bannerTitle: bulkProgram.bannerTitle,
    bannerSubtitle: bulkProgram.bannerSubtitle,
    ctaLabel: bulkProgram.ctaLabel,
    heroHeadline: bulkProgram.heroHeadline,
    heroDescription: bulkProgram.heroDescription,
  });
  const [editingSlabId, setEditingSlabId] = useState<string | null>(null);
  const [slabForm, setSlabForm] = useState<BulkProductSlab>({
    id: "",
    name: "",
    category: "Nattu Mart",
    unitLabel: "300g Pack",
    retailPrice: 199,
    moqLabel: "20 Packs",
    marginPct: 35,
    tiers: [
      { minQtyLabel: "20–49 Packs", unitPrice: 145 },
      { minQtyLabel: "50–99 Packs", unitPrice: 135 },
      { minQtyLabel: "100+ Packs", unitPrice: 125 },
    ],
  });

  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.currentTarget;
    const file = inputEl.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 512,
        maxDimension: 512,
        quality: 0.8,
        preserveAlpha: true,
      });
      updateBrandLogo({ ...brandLogo, imageUrl: compressed });
      showToast("Custom Prylo logo uploaded & optimized");
    } catch {
      showToast("Could not process logo image");
    } finally {
      inputEl.value = "";
    }
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdForm({
      ...p,
      weightOptions:
        p.pricingMode === "weight"
          ? resolveProductWeightOptions(p)
          : p.weightOptions,
    });
    productFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdForm({
      id: "",
      name: "",
      brand: "Nattu Mart",
      categoryId: categories[0]?.id || "nattu-mart",
      subCategoryId: subCategories[0]?.id || "nattu-masalas",
      dealCategoryIds: [],
      pricingMode: "unit",
      basePrice: 199,
      mrp: 199,
      baseWeightGrams: 300,
      weightOptions: buildDefaultWeightOptions(199, 199, 300),
      inStock: true,
      stockCount: 50,
      image: IMG.masalaSpices,
      shortTag: "",
      highlights: ["Authentic quality", "Delivered across all 14 districts"],
      description: "",
      colors: [],
      sizes: [],
      variants: [],
      pageNumber: 1,
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) return;
    const id = editingProductId || `prod-${Date.now()}`;
    const refWeight = prodForm.baseWeightGrams || 100;
    const normalizedWeightOptions =
      prodForm.pricingMode === "weight"
        ? resolveWeightOptionsFromValues(
            prodForm.basePrice,
            prodForm.mrp,
            prodForm.weightOptions,
            refWeight
          )
        : undefined;
    const savedOk = upsertProduct({
      ...prodForm,
      id,
      name: prodForm.name.trim(),
      weightOptions: normalizedWeightOptions,
      pageNumber: Math.min(100, Math.max(1, Number(prodForm.pageNumber) || 1)),
    });
    if (!savedOk) {
      showToast("Storage full — please try a smaller photo or remove unused items");
      return;
    }
    showToast(editingProductId ? "Product Saved!" : "New Product Saved!");
    resetProductForm();
  };

  const handleLoadPage = (num: number) => {
    const clamped = Math.min(100, Math.max(1, num));
    setPageNumEdit(clamped);
    setPageDraft(getPageConfig(clamped));
  };

  const toggleVerticalProduct = (prodId: string) => {
    if (verticalCardProductIds.includes(prodId)) {
      setVerticalCardProductIds(verticalCardProductIds.filter((id) => id !== prodId));
    } else {
      setVerticalCardProductIds([...verticalCardProductIds, prodId]);
    }
    showToast("Updated Vertical Card shelf");
  };

  const toggleAllProductsCardItem = (prodId: string) => {
    if (allProductsCardIds.includes(prodId)) {
      setAllProductsCardIds(allProductsCardIds.filter((id) => id !== prodId));
    } else {
      setAllProductsCardIds([...allProductsCardIds, prodId]);
    }
    showToast("Updated All-Products Scroll Card");
  };

  const moveAllProductsCardItem = (prodId: string, direction: "up" | "down") => {
    const idx = allProductsCardIds.indexOf(prodId);
    if (idx === -1) return;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= allProductsCardIds.length) return;
    const next = [...allProductsCardIds];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    setAllProductsCardIds(next);
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "products", label: "Products" },
    { id: "categories", label: "Categories & Pages 1–100" },
    { id: "banners", label: "Hero, Moving & 9:16 Banners" },
    { id: "videos", label: "Prylo Videos" },
    { id: "vertical", label: "All-Products & Vertical Card" },
    { id: "bulk", label: "Bulk Program" },
    { id: "ai", label: "Prylo AI FAQs" },
    { id: "districts", label: "14 Kerala Districts" },
    { id: "theme", label: "Logo, Theme & Reset" },
  ];

  const getBannerCategoryLabel = (catId?: string) => {
    if (!catId || catId === "all") return "All / Home";
    return categories.find((c) => c.id === catId)?.name || catId;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-4 pb-36 overflow-y-auto space-y-4">
      <div className="rounded-2xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-[var(--prylo-text)]">
            Prylo Master Admin Panel
          </h1>
          <p className="text-xs font-semibold text-[var(--prylo-text-muted)]">
            Changes save immediately to localStorage and update the live storefront
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ view: "home" })}
          className="px-3.5 py-2 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold whitespace-nowrap"
        >
          Back to Storefront
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? "bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)]"
                : "bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-[var(--prylo-text)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS */}
      {tab === "products" && (
        <div className="space-y-4">
          <form
            ref={productFormRef}
            onSubmit={handleSaveProduct}
            className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
                {editingProductId ? "Edit Product" : "Add New Product"}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs font-extrabold text-[var(--prylo-primary)]"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Product Name"
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Brand (e.g. Nattu Mart, Prylo Trend)"
                value={prodForm.brand}
                onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <select
                value={prodForm.categoryId}
                onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    Category: {c.name}
                  </option>
                ))}
              </select>
              <select
                value={prodForm.subCategoryId}
                onChange={(e) => setProdForm({ ...prodForm, subCategoryId: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              >
                {subCategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    Sub: {s.name}
                  </option>
                ))}
              </select>
              <select
                value={prodForm.pricingMode}
                onChange={(e) => {
                  const nextMode = e.target.value as PricingMode;
                  const refWeight = prodForm.baseWeightGrams || 300;
                  setProdForm({
                    ...prodForm,
                    pricingMode: nextMode,
                    baseWeightGrams: nextMode === "weight" ? refWeight : prodForm.baseWeightGrams,
                    weightOptions:
                      nextMode === "weight"
                        ? resolveWeightOptionsFromValues(
                            prodForm.basePrice,
                            prodForm.mrp,
                            prodForm.weightOptions,
                            refWeight
                          )
                        : prodForm.weightOptions,
                  });
                }}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold sm:col-span-2"
              >
                <option value="weight">100g–1kg Weight Calculator (All Grams)</option>
                <option value="unit">Standard Unit / Pack Price</option>
                <option value="kids_dress">Sized Apparel Options</option>
              </select>
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-bold text-[var(--prylo-text-muted)] shrink-0">
                  {prodForm.pricingMode === "weight"
                    ? `Price/${formatWeightShortLabel(prodForm.baseWeightGrams || 100)} ₹`
                    : "Price ₹"}
                </label>
                <input
                  type="number"
                  min={1}
                  value={prodForm.basePrice}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, basePrice: Number(e.target.value) || 0 })
                  }
                  className="flex-1 h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-bold text-[var(--prylo-text-muted)] shrink-0">
                  MRP ₹
                </label>
                <input
                  type="number"
                  min={1}
                  value={prodForm.mrp}
                  onChange={(e) => setProdForm({ ...prodForm, mrp: Number(e.target.value) || 0 })}
                  className="flex-1 h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-bold text-[var(--prylo-text-muted)] shrink-0">
                  Page (1–100)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={prodForm.pageNumber}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      pageNumber: Math.min(100, Math.max(1, Number(e.target.value) || 1)),
                    })
                  }
                  className="flex-1 h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-bold text-[var(--prylo-text-muted)] shrink-0">
                  Stock Count
                </label>
                <input
                  type="number"
                  min={0}
                  value={prodForm.stockCount}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      stockCount: Number(e.target.value) || 0,
                      inStock: (Number(e.target.value) || 0) > 0,
                    })
                  }
                  className="flex-1 h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                />
              </div>
            </div>

            {prodForm.pricingMode === "weight" && (
              <div className="rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-[var(--prylo-text)]">
                      All Gram Weights &amp; Custom Prices (100g – 1kg)
                    </div>
                    <div className="text-[11px] font-semibold text-[var(--prylo-text-muted)]">
                      Enable or customize exact Selling Price &amp; M.R.P. per gram size
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Base Pack Weight"
                      value={prodForm.baseWeightGrams || 100}
                      onChange={(e) => {
                        const nextRef = Number(e.target.value) || 100;
                        setProdForm({ ...prodForm, baseWeightGrams: nextRef });
                      }}
                      className="h-8 px-2 rounded-lg bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-[11px] font-extrabold text-[var(--prylo-text)]"
                    >
                      <option value={100}>Base: 100g</option>
                      <option value={300}>Base: 300g</option>
                      <option value={500}>Base: 500g</option>
                      <option value={1000}>Base: 1kg</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const refWeight = prodForm.baseWeightGrams || 100;
                        const currentOpts = resolveWeightOptionsFromValues(
                          prodForm.basePrice,
                          prodForm.mrp,
                          prodForm.weightOptions,
                          refWeight
                        );
                        const autoFilled = buildDefaultWeightOptions(
                          prodForm.basePrice,
                          prodForm.mrp,
                          refWeight
                        ).map((def) => {
                          const prev = currentOpts.find((o) => o.grams === def.grams);
                          return { ...def, enabled: prev ? prev.enabled : true };
                        });
                        setProdForm({ ...prodForm, weightOptions: autoFilled });
                        showToast(
                          `Auto-filled 100g–1kg prices from ${formatWeightShortLabel(refWeight)} base rate`
                        );
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--prylo-surface)] border border-[var(--prylo-border)] text-[11px] font-extrabold text-[#B46928] hover:bg-[var(--prylo-surface)]/80"
                    >
                      Auto-Fill from {formatWeightShortLabel(prodForm.baseWeightGrams || 100)} Rate
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {resolveWeightOptionsFromValues(
                    prodForm.basePrice,
                    prodForm.mrp,
                    prodForm.weightOptions,
                    prodForm.baseWeightGrams || 100
                  ).map((opt) => (
                    <div
                      key={opt.grams}
                      className={`p-2 rounded-xl border flex items-center gap-2 ${
                        opt.enabled
                          ? "bg-[var(--prylo-card)] border-[var(--prylo-border)]"
                          : "bg-[var(--prylo-surface)]/40 border-[var(--prylo-border)]/60 opacity-70"
                      }`}
                    >
                      <label className="flex items-center gap-1.5 min-w-[68px] cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={opt.enabled}
                          onChange={(e) => {
                            const refWeight = prodForm.baseWeightGrams || 100;
                            const current = resolveWeightOptionsFromValues(
                              prodForm.basePrice,
                              prodForm.mrp,
                              prodForm.weightOptions,
                              refWeight
                            );
                            const enabledCount = current.filter((w) => w.enabled).length;
                            if (!e.target.checked && enabledCount <= 1) {
                              showToast("Keep at least one gram weight enabled");
                              return;
                            }
                            const next = current.map((w) =>
                              w.grams === opt.grams ? { ...w, enabled: e.target.checked } : w
                            );
                            setProdForm({ ...prodForm, weightOptions: next });
                          }}
                          className="accent-[#B46928] w-4 h-4 rounded"
                        />
                        <span className="text-xs font-extrabold tabular-nums text-[var(--prylo-text)]">
                          {opt.label}
                        </span>
                      </label>

                      <div className="flex-1 grid grid-cols-2 gap-1.5">
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] font-bold text-[var(--prylo-text-muted)]">
                            ₹
                          </span>
                          <input
                            type="number"
                            min={1}
                            aria-label={`${opt.label} selling price`}
                            value={opt.price}
                            onChange={(e) => {
                              const val = Math.max(1, Number(e.target.value) || 0);
                              const refWeight = prodForm.baseWeightGrams || 100;
                              const current = resolveWeightOptionsFromValues(
                                prodForm.basePrice,
                                prodForm.mrp,
                                prodForm.weightOptions,
                                refWeight
                              );
                              const next = current.map((w) =>
                                w.grams === opt.grams ? { ...w, price: val } : w
                              );
                              setProdForm({ ...prodForm, weightOptions: next });
                            }}
                            className="w-full h-8 px-2 rounded-lg bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] font-bold text-[var(--prylo-text-muted)]">
                            MRP
                          </span>
                          <input
                            type="number"
                            min={1}
                            aria-label={`${opt.label} MRP`}
                            value={opt.mrp}
                            onChange={(e) => {
                              const val = Math.max(1, Number(e.target.value) || 0);
                              const refWeight = prodForm.baseWeightGrams || 100;
                              const current = resolveWeightOptionsFromValues(
                                prodForm.basePrice,
                                prodForm.mrp,
                                prodForm.weightOptions,
                                refWeight
                              );
                              const next = current.map((w) =>
                                w.grams === opt.grams ? { ...w, mrp: val } : w
                              );
                              setProdForm({ ...prodForm, weightOptions: next });
                            }}
                            className="w-full h-8 px-2 rounded-lg bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <AdminImagePicker
              label="Product Photo"
              value={prodForm.image}
              onChange={(url) => setProdForm({ ...prodForm, image: url })}
              presets={PRESET_IMAGES}
              maxWidth={800}
              quality={0.75}
              previewClassName="w-20 h-20"
              onUploadSuccess={() => showToast("Product photo ready — tap Save")}
              onUploadError={(msg) => showToast(msg)}
            />

            <textarea
              rows={2}
              placeholder="Short product description"
              value={prodForm.description}
              onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
              className="w-full p-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-semibold"
            />

            <button
              type="submit"
              className="w-full sm:w-auto min-w-[200px] h-12 px-6 rounded-xl bg-[#B46928] hover:bg-[#96531B] active:scale-[0.99] text-white text-sm font-extrabold shadow-md inline-flex items-center justify-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{editingProductId ? "Save Product Changes" : "Save Product"}</span>
            </button>
          </form>

          {/* Existing Products List */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] divide-y divide-[var(--prylo-border)]/70">
            {products.map((p) => (
              <div key={p.id} className="p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-10 h-10 rounded-lg object-cover bg-[var(--prylo-surface)] border border-[var(--prylo-border)] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[var(--prylo-text)] truncate">
                      {p.name}
                    </div>
                    <div className="text-[11px] font-semibold text-[var(--prylo-text-muted)] tabular-nums">
                      ₹{p.basePrice} ({p.pricingMode}) · Page {p.pageNumber} · Stock: {p.stockCount}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditProduct(p)}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--prylo-surface)] text-xs font-extrabold text-[var(--prylo-text)]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteProduct(p.id);
                      showToast("Product deleted");
                    }}
                    aria-label="Delete product"
                    className="w-8 h-8 rounded-lg bg-[#FDF2F2] text-[#B3261E] flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES, SUBCATEGORIES & PAGES 1-100 */}
      {tab === "categories" && (
        <div className="space-y-4">
          {/* Add Category */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
              Add Category ({categories.length} total)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Category Name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Subtitle / Accent"
                value={catAccent}
                onChange={(e) => setCatAccent(e.target.value)}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => {
                  if (!catName.trim()) return;
                  const newCat: Category = {
                    id: `cat-${Date.now()}`,
                    name: catName.trim(),
                    shortLabel: catName.trim().slice(0, 14),
                    isTopStrip: false,
                    sortOrder: categories.length + 1,
                    accentLabel: catAccent.trim() || "Collection",
                    image: catImage,
                    pageNumber: categories.length + 1,
                  };
                  upsertCategory(newCat);
                  setCatName("");
                  showToast("Category added");
                }}
                className="h-10 px-4 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--prylo-surface)] text-xs font-bold flex items-center gap-2"
                >
                  <span>{c.name}</span>
                  {!c.isTopStrip && (
                    <button
                      type="button"
                      onClick={() => deleteCategory(c.id)}
                      className="text-[#B3261E] font-extrabold"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Add Sub-Category */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
              Add Sub-Category ({subCategories.length} total)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={subCatId}
                onChange={(e) => setSubCatId(e.target.value)}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    Parent: {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Sub-Category Name"
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => {
                  if (!subName.trim()) return;
                  const nextSub: SubCategory = {
                    id: `sub-${Date.now()}`,
                    categoryId: subCatId,
                    name: subName.trim(),
                    description: subDesc.trim() || "Curated sub-category collection.",
                  };
                  upsertSubCategory(nextSub);
                  setSubName("");
                  setSubDesc("");
                  showToast("Sub-category added");
                }}
                className="h-10 px-4 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold"
              >
                Add Sub-Category
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {subCategories.map((s) => (
                <div
                  key={s.id}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold flex items-center gap-2"
                >
                  <span>{s.name}</span>
                  <button
                    type="button"
                    onClick={() => deleteSubCategory(s.id)}
                    className="text-[#B3261E] font-extrabold"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Page 1-100 Editor */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
                Dynamic Pages 1–100 Configurator
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--prylo-text-muted)]">Page #</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={pageNumEdit}
                  onChange={(e) => handleLoadPage(Number(e.target.value) || 1)}
                  className="w-16 h-9 px-2 rounded-lg bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-extrabold tabular-nums text-center"
                />
              </div>
            </div>

            <input
              type="text"
              placeholder="Page Title"
              value={pageDraft.title}
              onChange={(e) => setPageDraft({ ...pageDraft, title: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <input
              type="text"
              placeholder="Page Subtitle"
              value={pageDraft.subtitle}
              onChange={(e) => setPageDraft({ ...pageDraft, subtitle: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <input
              type="text"
              placeholder="Banner Note"
              value={pageDraft.bannerText}
              onChange={(e) => setPageDraft({ ...pageDraft, bannerText: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  upsertDynamicPage(pageDraft);
                  showToast(`Saved Page ${pageDraft.pageNumber}`);
                }}
                className="h-10 px-4 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold"
              >
                Save Page {pageDraft.pageNumber}
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: "page", pageNumber: pageDraft.pageNumber })}
                className="h-10 px-4 rounded-xl bg-[var(--prylo-surface)] text-[var(--prylo-text)] text-xs font-extrabold"
              >
                Preview Page {pageDraft.pageNumber}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HERO, MOVING & 9:16 BANNERS */}
      {tab === "banners" && (
        <div className="space-y-4 pb-10">
          {/* Moving Auto-Scrolling Banners */}
          <div
            ref={movingFormRef}
            className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 pb-6 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
                Moving / Auto-Scrolling Banners ({movingBanners.length})
              </h2>
              {editingMovingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingMovingId(null);
                    setMovingForm({
                      id: "",
                      kicker: "Featured Deal",
                      title: "",
                      subtitle: "",
                      ctaLabel: "Explore",
                      image: IMG.wayanadHoney,
                      categoryId: "all",
                      targetType: "category",
                      targetId: "this-week",
                    });
                  }}
                  className="text-xs font-extrabold text-[var(--prylo-primary)]"
                >
                  + New Banner
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-[var(--prylo-text-muted)]">
                Choose Moving Banner Slot to Edit (or Create New)
              </label>
              <select
                value={editingMovingId || "__new__"}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "__new__") {
                    setEditingMovingId(null);
                    setMovingForm({
                      id: "",
                      kicker: "Featured Deal",
                      title: "",
                      subtitle: "",
                      ctaLabel: "Explore",
                      image: IMG.wayanadHoney,
                      categoryId: "all",
                      targetType: "category",
                      targetId: "this-week",
                    });
                    return;
                  }
                  const found = movingBanners.find((b) => b.id === val);
                  if (found) {
                    setEditingMovingId(found.id);
                    setMovingForm({ ...found, categoryId: found.categoryId || "all" });
                  }
                }}
                className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]"
              >
                <option value="__new__">+ Add New Moving Banner</option>
                {movingBanners.map((b, idx) => (
                  <option key={b.id} value={b.id}>
                    Edit Slot {idx + 1}: {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Banner Tag / Kicker"
                value={movingForm.kicker}
                onChange={(e) => setMovingForm({ ...movingForm, kicker: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Moving Banner Title"
                value={movingForm.title}
                onChange={(e) => setMovingForm({ ...movingForm, title: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Banner Subtitle"
                value={movingForm.subtitle}
                onChange={(e) => setMovingForm({ ...movingForm, subtitle: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Button Label (e.g. Shop Now)"
                value={movingForm.ctaLabel}
                onChange={(e) => setMovingForm({ ...movingForm, ctaLabel: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] font-extrabold text-[var(--prylo-text-muted)]">
                  Assign to Category
                </label>
                <select
                  value={movingForm.categoryId || "all"}
                  onChange={(e) => {
                    const catVal = e.target.value;
                    setMovingForm({
                      ...movingForm,
                      categoryId: catVal,
                      targetId:
                        movingForm.targetType === "category" && catVal !== "all"
                          ? catVal
                          : movingForm.targetId,
                    });
                  }}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]"
                >
                  <option value="all">All / Home</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <select
                value={movingForm.targetType}
                onChange={(e) =>
                  setMovingForm({ ...movingForm, targetType: e.target.value as BannerTargetType })
                }
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              >
                <option value="category">Target: Category</option>
                <option value="subcategory">Target: Sub-Category</option>
                <option value="product">Target: Product</option>
                <option value="page">Target: Page (1–100)</option>
              </select>
              <input
                type="text"
                placeholder="Target ID or Page # (1–100)"
                value={movingForm.targetId}
                onChange={(e) => setMovingForm({ ...movingForm, targetId: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
            </div>

            <AdminImagePicker
              label="Moving Banner Photo"
              value={movingForm.image}
              onChange={(url) => setMovingForm({ ...movingForm, image: url })}
              presets={PRESET_IMAGES}
              maxWidth={800}
              maxDimension={1200}
              quality={0.75}
              maxDataUrlLength={140_000}
              previewClassName="w-24 h-14"
              onUploadSuccess={() => showToast("Moving banner photo ready — tap Save Banner")}
              onUploadError={(msg) => showToast(msg)}
            />

            <div className="pt-1 pb-2">
              <button
                type="button"
                onClick={() => {
                  const cleanTitle = movingForm.title.trim() || "Prylo Featured Deal";
                  const id = editingMovingId || `mov-${Date.now()}`;
                  const savedOk = upsertMovingBanner({
                    ...movingForm,
                    id,
                    title: cleanTitle,
                    categoryId: movingForm.categoryId || "all",
                  });
                  if (!savedOk) {
                    showToast("Storage full — try a smaller photo or remove old banners");
                    return;
                  }
                  setEditingMovingId(null);
                  setMovingForm({
                    id: "",
                    kicker: "Featured Deal",
                    title: "",
                    subtitle: "",
                    ctaLabel: "Explore",
                    image: IMG.wayanadHoney,
                    categoryId: "all",
                    targetType: "category",
                    targetId: "this-week",
                  });
                  showToast("Banner Saved!");
                }}
                className="w-full sm:w-auto min-w-[200px] h-12 px-6 rounded-xl bg-[#B46928] hover:bg-[#96531B] active:scale-[0.99] text-white text-sm font-extrabold shadow-md inline-flex items-center justify-center gap-2 transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save Banner</span>
              </button>
            </div>

            <div className="divide-y divide-[var(--prylo-border)]/70">
              {movingBanners.map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={b.image}
                      alt={b.title}
                      className="w-14 h-9 rounded-lg object-cover bg-[var(--prylo-surface)] border border-[var(--prylo-border)] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-extrabold text-[var(--prylo-text)] truncate">{b.title}</div>
                      <div className="font-semibold text-[var(--prylo-text-muted)] truncate">
                        Category: {getBannerCategoryLabel(b.categoryId)} · {b.targetType}: {b.targetId}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMovingId(b.id);
                        setMovingForm({ ...b, categoryId: b.categoryId || "all" });
                        movingFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--prylo-surface)] text-[var(--prylo-text)] font-extrabold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteMovingBanner(b.id);
                        if (editingMovingId === b.id) setEditingMovingId(null);
                        showToast("Moving banner deleted");
                      }}
                      className="text-[#B3261E] font-extrabold px-2 py-1"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Banners */}
          <div
            ref={heroFormRef}
            className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 pb-6 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
                Hero Banners ({heroBanners.length})
              </h2>
              {editingHeroId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingHeroId(null);
                    setHeroForm({
                      id: "",
                      kicker: "Prylo Spotlight",
                      title: "",
                      subtitle: "",
                      ctaLabel: "Shop Now",
                      image: IMG.nattuMasalaHero,
                      categoryId: "all",
                      targetType: "category",
                      targetId: "nattu-mart",
                    });
                  }}
                  className="text-xs font-extrabold text-[var(--prylo-primary)]"
                >
                  + New Banner
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-[var(--prylo-text-muted)]">
                Choose Hero Banner Slot to Edit (or Create New)
              </label>
              <select
                value={editingHeroId || "__new__"}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "__new__") {
                    setEditingHeroId(null);
                    setHeroForm({
                      id: "",
                      kicker: "Prylo Spotlight",
                      title: "",
                      subtitle: "",
                      ctaLabel: "Shop Now",
                      image: IMG.nattuMasalaHero,
                      categoryId: "all",
                      targetType: "category",
                      targetId: "nattu-mart",
                    });
                    return;
                  }
                  const found = heroBanners.find((b) => b.id === val);
                  if (found) {
                    setEditingHeroId(found.id);
                    setHeroForm({ ...found, categoryId: found.categoryId || "all" });
                  }
                }}
                className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]"
              >
                <option value="__new__">+ Add New Hero Banner</option>
                {heroBanners.map((b, idx) => (
                  <option key={b.id} value={b.id}>
                    Edit Slot {idx + 1}: {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Hero Kicker (e.g. Prylo Spotlight)"
                value={heroForm.kicker}
                onChange={(e) => setHeroForm({ ...heroForm, kicker: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Hero Title"
                value={heroForm.title}
                onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Hero Subtitle"
                value={heroForm.subtitle}
                onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="CTA Label"
                value={heroForm.ctaLabel}
                onChange={(e) => setHeroForm({ ...heroForm, ctaLabel: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] font-extrabold text-[var(--prylo-text-muted)]">
                  Assign to Category
                </label>
                <select
                  value={heroForm.categoryId || "all"}
                  onChange={(e) => {
                    const catVal = e.target.value;
                    setHeroForm({
                      ...heroForm,
                      categoryId: catVal,
                      targetId:
                        heroForm.targetType === "category" && catVal !== "all"
                          ? catVal
                          : heroForm.targetId,
                    });
                  }}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]"
                >
                  <option value="all">All / Home</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <select
                value={heroForm.targetType}
                onChange={(e) =>
                  setHeroForm({ ...heroForm, targetType: e.target.value as BannerTargetType })
                }
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              >
                <option value="category">Target: Category</option>
                <option value="subcategory">Target: Sub-Category</option>
                <option value="product">Target: Product</option>
                <option value="page">Target: Page (1–100)</option>
              </select>
              <input
                type="text"
                placeholder="Target ID or Page # (1–100)"
                value={heroForm.targetId}
                onChange={(e) => setHeroForm({ ...heroForm, targetId: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
            </div>

            <AdminImagePicker
              label="Hero Banner Photo"
              value={heroForm.image}
              onChange={(url) => setHeroForm({ ...heroForm, image: url })}
              presets={PRESET_IMAGES}
              maxWidth={800}
              maxDimension={1200}
              quality={0.75}
              maxDataUrlLength={140_000}
              previewClassName="w-28 h-14"
              onUploadSuccess={() => showToast("Hero banner photo ready — tap Save Banner")}
              onUploadError={(msg) => showToast(msg)}
            />

            <div className="pt-1 pb-2">
              <button
                type="button"
                onClick={() => {
                  const cleanTitle = heroForm.title.trim() || "Prylo Hero Spotlight";
                  const id = editingHeroId || `hero-${Date.now()}`;
                  const savedOk = upsertHeroBanner({
                    ...heroForm,
                    id,
                    title: cleanTitle,
                    categoryId: heroForm.categoryId || "all",
                  });
                  if (!savedOk) {
                    showToast("Storage full — try a smaller photo or remove old banners");
                    return;
                  }
                  setEditingHeroId(null);
                  setHeroForm({
                    id: "",
                    kicker: "Prylo Spotlight",
                    title: "",
                    subtitle: "",
                    ctaLabel: "Shop Now",
                    image: IMG.nattuMasalaHero,
                    categoryId: "all",
                    targetType: "category",
                    targetId: "nattu-mart",
                  });
                  showToast("Banner Saved!");
                }}
                className="w-full sm:w-auto min-w-[200px] h-12 px-6 rounded-xl bg-[#B46928] hover:bg-[#96531B] active:scale-[0.99] text-white text-sm font-extrabold shadow-md inline-flex items-center justify-center gap-2 transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save Banner</span>
              </button>
            </div>

            <div className="divide-y divide-[var(--prylo-border)]/70">
              {heroBanners.map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={b.image}
                      alt={b.title}
                      className="w-16 h-9 rounded-lg object-cover bg-[var(--prylo-surface)] border border-[var(--prylo-border)] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-extrabold text-[var(--prylo-text)] truncate">{b.title}</div>
                      <div className="font-semibold text-[var(--prylo-text-muted)] truncate">
                        Category: {getBannerCategoryLabel(b.categoryId)} · {b.targetType}: {b.targetId}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingHeroId(b.id);
                        setHeroForm({ ...b, categoryId: b.categoryId || "all" });
                        heroFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--prylo-surface)] text-[var(--prylo-text)] font-extrabold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteHeroBanner(b.id);
                        if (editingHeroId === b.id) setEditingHeroId(null);
                        showToast("Hero banner deleted");
                      }}
                      className="text-[#B3261E] font-extrabold px-2 py-1"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 9:16 4-Banner Slider */}
          <div
            ref={nsFormRef}
            className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 pb-6 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
                9:16 Multi-Banner Slider Items ({nineSixteenBanners.length})
              </h2>
              {editingNsId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNsId(null);
                    setNsForm({
                      id: "",
                      tag: "Featured",
                      title: "",
                      subtitle: "",
                      image: IMG.giftChocolate,
                      categoryId: "all",
                      targetType: "category",
                      targetId: "prylo-trend",
                    });
                  }}
                  className="text-xs font-extrabold text-[var(--prylo-primary)]"
                >
                  + New Banner
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-[var(--prylo-text-muted)]">
                Choose 9:16 Banner Slot to Update (or Create New)
              </label>
              <select
                value={editingNsId || "__new__"}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "__new__") {
                    setEditingNsId(null);
                    setNsForm({
                      id: "",
                      tag: "Featured",
                      title: "",
                      subtitle: "",
                      image: IMG.giftChocolate,
                      categoryId: "all",
                      targetType: "category",
                      targetId: "prylo-trend",
                    });
                    return;
                  }
                  const found = nineSixteenBanners.find((b) => b.id === val);
                  if (found) {
                    setEditingNsId(found.id);
                    setNsForm({ ...found, categoryId: found.categoryId || "all" });
                  }
                }}
                className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]"
              >
                <option value="__new__">+ Add New 9:16 Banner</option>
                {nineSixteenBanners.map((b, idx) => (
                  <option key={b.id} value={b.id}>
                    Edit Slot {idx + 1}: {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Tag (e.g. Festival Pick)"
                value={nsForm.tag}
                onChange={(e) => setNsForm({ ...nsForm, tag: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="9:16 Card Title"
                value={nsForm.title}
                onChange={(e) => setNsForm({ ...nsForm, title: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Subtitle"
                value={nsForm.subtitle}
                onChange={(e) => setNsForm({ ...nsForm, subtitle: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold sm:col-span-2"
              />
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] font-extrabold text-[var(--prylo-text-muted)]">
                  Assign to Category
                </label>
                <select
                  value={nsForm.categoryId || "all"}
                  onChange={(e) => {
                    const catVal = e.target.value;
                    setNsForm({
                      ...nsForm,
                      categoryId: catVal,
                      targetId:
                        nsForm.targetType === "category" && catVal !== "all"
                          ? catVal
                          : nsForm.targetId,
                    });
                  }}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]"
                >
                  <option value="all">All / Home</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <select
                value={nsForm.targetType}
                onChange={(e) =>
                  setNsForm({ ...nsForm, targetType: e.target.value as BannerTargetType })
                }
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              >
                <option value="page">Target: Page (1–100)</option>
                <option value="category">Target: Category</option>
                <option value="subcategory">Target: Sub-Category</option>
                <option value="product">Target: Product</option>
              </select>
              <input
                type="text"
                placeholder="Target ID or Page #"
                value={nsForm.targetId}
                onChange={(e) => setNsForm({ ...nsForm, targetId: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
            </div>

            <AdminImagePicker
              label="9:16 Slider Photo"
              value={nsForm.image}
              onChange={(url) => setNsForm({ ...nsForm, image: url })}
              presets={PRESET_IMAGES}
              maxWidth={800}
              maxDimension={1440}
              quality={0.75}
              maxDataUrlLength={140_000}
              previewClassName="w-14 h-24"
              onUploadSuccess={() => showToast("9:16 photo ready — tap Save Banner")}
              onUploadError={(msg) => showToast(msg)}
            />

            <div className="pt-1 pb-2">
              <button
                type="button"
                onClick={() => {
                  const cleanTitle = nsForm.title.trim() || "Prylo Spotlight";
                  const cleanSubtitle =
                    nsForm.subtitle.trim() || "Curated Kerala pick";
                  const id = editingNsId || `ns-${Date.now()}`;
                  const savedOk = upsertNineSixteenBanner({
                    ...nsForm,
                    id,
                    title: cleanTitle,
                    subtitle: cleanSubtitle,
                    categoryId: nsForm.categoryId || "all",
                  });
                  if (!savedOk) {
                    showToast("Storage full — try a smaller photo or remove old banners");
                    return;
                  }
                  setEditingNsId(null);
                  setNsForm({
                    id: "",
                    tag: "Featured",
                    title: "",
                    subtitle: "",
                    image: IMG.giftChocolate,
                    categoryId: "all",
                    targetType: "category",
                    targetId: "prylo-trend",
                  });
                  showToast("Banner Saved!");
                }}
                className="w-full sm:w-auto min-w-[200px] h-12 px-6 rounded-xl bg-[#B46928] hover:bg-[#96531B] active:scale-[0.99] text-white text-sm font-extrabold shadow-md inline-flex items-center justify-center gap-2 transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save Banner</span>
              </button>
            </div>

            <div className="divide-y divide-[var(--prylo-border)]/70">
              {nineSixteenBanners.map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={b.image}
                      alt={b.title}
                      className="w-9 h-14 rounded-lg object-cover bg-[var(--prylo-surface)] border border-[var(--prylo-border)] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-extrabold text-[var(--prylo-text)] truncate">{b.title}</div>
                      <div className="font-semibold text-[var(--prylo-text-muted)] truncate">
                        Category: {getBannerCategoryLabel(b.categoryId)} · {b.targetType}: {b.targetId}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNsId(b.id);
                        setNsForm({ ...b, categoryId: b.categoryId || "all" });
                        nsFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--prylo-surface)] text-[var(--prylo-text)] font-extrabold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteNineSixteenBanner(b.id);
                        if (editingNsId === b.id) setEditingNsId(null);
                        showToast("9:16 Banner deleted");
                      }}
                      className="text-[#B3261E] font-extrabold px-2 py-1"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ALL-PRODUCTS SCROLLABLE CARD & VERTICAL SHELF MANAGER */}
      {tab === "vertical" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
                  All-Products Hand-Scrollable Card ({allProductsCardIds.length} of {products.length} items)
                </h2>
                <p className="text-[11px] font-semibold text-[var(--prylo-text-muted)]">
                  Toggle visibility and reorder products shown inside the Amazon-style card
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAllProductsCardIds(products.map((p) => p.id));
                  showToast("All products included in scroll card");
                }}
                className="px-3 py-1.5 rounded-lg bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold"
              >
                Include All Products
              </button>
            </div>

            {/* Ordered Active Items */}
            <div className="space-y-2">
              {allProductsCardIds.map((id, idx) => {
                const prod = products.find((p) => p.id === id);
                if (!prod) return null;
                return (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)]"
                  >
                    <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked
                        onChange={() => toggleAllProductsCardItem(prod.id)}
                        className="w-4 h-4 accent-[var(--prylo-primary)] shrink-0"
                      />
                      <span className="text-xs font-extrabold text-[var(--prylo-text)] truncate">
                        {idx + 1}. {prod.name}
                      </span>
                    </label>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveAllProductsCardItem(prod.id, "up")}
                        aria-label={`Move ${prod.name} up`}
                        className="w-8 h-8 rounded-lg bg-[var(--prylo-card)] border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text)] disabled:opacity-35"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === allProductsCardIds.length - 1}
                        onClick={() => moveAllProductsCardItem(prod.id, "down")}
                        aria-label={`Move ${prod.name} down`}
                        className="w-8 h-8 rounded-lg bg-[var(--prylo-card)] border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text)] disabled:opacity-35"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Excluded Products */}
              {products
                .filter((p) => !allProductsCardIds.includes(p.id))
                .map((p) => (
                  <label
                    key={p.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--prylo-surface)]/40 border border-dashed border-[var(--prylo-border)] cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={false}
                        onChange={() => toggleAllProductsCardItem(p.id)}
                        className="w-4 h-4 accent-[var(--prylo-primary)] shrink-0"
                      />
                      <span className="text-xs font-bold text-[var(--prylo-text-muted)] truncate">
                        {p.name} (Hidden)
                      </span>
                    </div>
                  </label>
                ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
              Quick-Pick Shelf Items ({verticalCardProductIds.length} active)
            </h2>
            <div className="space-y-2">
              {products.map((p) => {
                const checked = verticalCardProductIds.includes(p.id);
                return (
                  <label
                    key={p.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] cursor-pointer"
                  >
                    <span className="text-xs font-bold text-[var(--prylo-text)]">{p.name}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleVerticalProduct(p.id)}
                      className="w-4 h-4 accent-[var(--prylo-primary)]"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PRYLO AI BANNER & FAQS */}
      {tab === "ai" && (
        <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
          <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
            Prylo AI Banner &amp; Quick FAQs
          </h2>
          <input
            type="text"
            value={aiDraft.bannerTitle}
            onChange={(e) => setAiDraft({ ...aiDraft, bannerTitle: e.target.value })}
            placeholder="AI Banner Title"
            className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
          />
          <input
            type="text"
            value={aiDraft.bannerSubtitle}
            onChange={(e) => setAiDraft({ ...aiDraft, bannerSubtitle: e.target.value })}
            placeholder="AI Banner Subtitle"
            className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
          />
          <button
            type="button"
            onClick={() => {
              updatePryloAI(aiDraft);
              showToast("Prylo AI settings saved");
            }}
            className="h-10 px-4 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold"
          >
            Save Prylo AI Settings
          </button>

          <div className="pt-3 border-t border-[var(--prylo-border)] space-y-2">
            <h3 className="text-xs font-extrabold text-[var(--prylo-text)]">Add Quick FAQ</h3>
            <input
              type="text"
              placeholder="FAQ Question"
              value={newFaqQ}
              onChange={(e) => setNewFaqQ(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <textarea
              rows={2}
              placeholder="FAQ Answer"
              value={newFaqA}
              onChange={(e) => setNewFaqA(e.target.value)}
              className="w-full p-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <button
              type="button"
              onClick={() => {
                if (!newFaqQ.trim() || !newFaqA.trim()) return;
                const updated = {
                  ...aiDraft,
                  faqs: [
                    ...aiDraft.faqs,
                    { id: `faq-${Date.now()}`, question: newFaqQ.trim(), answer: newFaqA.trim() },
                  ],
                };
                setAiDraft(updated);
                updatePryloAI(updated);
                setNewFaqQ("");
                setNewFaqA("");
                showToast("FAQ added");
              }}
              className="h-10 px-4 rounded-xl bg-[var(--prylo-surface)] text-[var(--prylo-text)] text-xs font-extrabold"
            >
              Add FAQ Chip
            </button>
          </div>
        </div>
      )}

      {/* TAB 6: KERALA 14 DISTRICTS */}
      {tab === "districts" && (
        <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] divide-y divide-[var(--prylo-border)]/70">
          {districts.map((d) => (
            <div key={d.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-[130px]">
                <div className="text-xs font-extrabold text-[var(--prylo-text)]">{d.name}</div>
                <div className="text-[11px] font-semibold text-[var(--prylo-text-muted)]">
                  Free ≥ ₹{d.freeDeliveryAbove}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={d.deliveryEta}
                  onChange={(e) => updateDistrict({ ...d, deliveryEta: e.target.value })}
                  className="w-28 h-9 px-2 rounded-lg bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
                />
                <input
                  type="number"
                  value={d.deliveryFee}
                  onChange={(e) =>
                    updateDistrict({ ...d, deliveryFee: Number(e.target.value) || 0 })
                  }
                  className="w-16 h-9 px-2 rounded-lg bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                />
                <label className="text-xs font-bold flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={d.available}
                    onChange={(e) => updateDistrict({ ...d, available: e.target.checked })}
                    className="accent-[var(--prylo-primary)]"
                  />
                  <span>Active</span>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4B: PRYLO VIDEOS */}
      {tab === "videos" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
              Add Prylo Video Showcase Item ({videos.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Video Title"
                value={videoForm.title}
                onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 0:45)"
                value={videoForm.duration}
                onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <select
                value={videoForm.thumbnail}
                onChange={(e) => setVideoForm({ ...videoForm, thumbnail: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              >
                {PRESET_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>
                    Thumbnail: {img.label}
                  </option>
                ))}
              </select>
              <input
                type="url"
                placeholder="Optional MP4 Video URL"
                value={videoForm.videoUrl || ""}
                onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <select
                value={videoForm.targetType}
                onChange={(e) =>
                  setVideoForm({ ...videoForm, targetType: e.target.value as BannerTargetType })
                }
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              >
                <option value="product">Target: Product</option>
                <option value="category">Target: Category</option>
                <option value="subcategory">Target: Sub-Category</option>
                <option value="page">Target: Page (1–100)</option>
              </select>
              <input
                type="text"
                placeholder="Target ID or Page #"
                value={videoForm.targetId}
                onChange={(e) => setVideoForm({ ...videoForm, targetId: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
            </div>
            <input
              type="text"
              placeholder="Video Subtitle / Description"
              value={videoForm.subtitle}
              onChange={(e) => setVideoForm({ ...videoForm, subtitle: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <button
              type="button"
              onClick={() => {
                if (!videoForm.title.trim()) return;
                upsertVideo({
                  ...videoForm,
                  id: `vid-${Date.now()}`,
                  title: videoForm.title.trim(),
                  videoUrl: videoForm.videoUrl?.trim() || undefined,
                });
                setVideoForm({ ...videoForm, title: "", subtitle: "", videoUrl: "" });
                showToast("Prylo video added");
              }}
              className="h-10 px-4 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Prylo Video</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] divide-y divide-[var(--prylo-border)]/70">
            {videos.map((v) => (
              <div key={v.id} className="p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[var(--prylo-text)] truncate">
                    {v.title} ({v.duration})
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--prylo-text-muted)]">
                    Links to {v.targetType}: {v.targetId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteVideo(v.id);
                    showToast("Video deleted");
                  }}
                  className="text-[#B3261E] text-xs font-extrabold px-2 py-1 shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6B: PRYLO BULK PROGRAM */}
      {tab === "bulk" && (
        <div className="space-y-4">
          {/* Bulk Banner & Hero Copy */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
              Bulk Program Banner &amp; Hero Copy
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={bulkCopyDraft.badgeText}
                onChange={(e) =>
                  setBulkCopyDraft({ ...bulkCopyDraft, badgeText: e.target.value })
                }
                placeholder="Badge Text (e.g. WHOLESALE & RESELLER PARTNER)"
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                value={bulkCopyDraft.ctaLabel}
                onChange={(e) =>
                  setBulkCopyDraft({ ...bulkCopyDraft, ctaLabel: e.target.value })
                }
                placeholder="CTA Button Label"
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
            </div>
            <input
              type="text"
              value={bulkCopyDraft.bannerTitle}
              onChange={(e) =>
                setBulkCopyDraft({ ...bulkCopyDraft, bannerTitle: e.target.value })
              }
              placeholder="Home Banner Title"
              className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <textarea
              rows={2}
              value={bulkCopyDraft.bannerSubtitle}
              onChange={(e) =>
                setBulkCopyDraft({ ...bulkCopyDraft, bannerSubtitle: e.target.value })
              }
              placeholder="Home Banner Subtitle"
              className="w-full p-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <input
              type="text"
              value={bulkCopyDraft.heroHeadline}
              onChange={(e) =>
                setBulkCopyDraft({ ...bulkCopyDraft, heroHeadline: e.target.value })
              }
              placeholder="Dedicated Page Hero Headline"
              className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <textarea
              rows={2}
              value={bulkCopyDraft.heroDescription}
              onChange={(e) =>
                setBulkCopyDraft({ ...bulkCopyDraft, heroDescription: e.target.value })
              }
              placeholder="Dedicated Page Hero Description"
              className="w-full p-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
            />
            <button
              type="button"
              onClick={() => {
                updateBulkProgram({ ...bulkProgram, ...bulkCopyDraft });
                showToast("Bulk Program copy saved");
              }}
              className="h-10 px-4 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save Bulk Program Copy</span>
            </button>
          </div>

          {/* Add / Edit Bulk Product Slabs & Factory Tiers */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
                {editingSlabId
                  ? "Edit Factory Wholesale Slab"
                  : `Add Bulk Product Slab (${bulkProgram.slabs.length})`}
              </h2>
              {editingSlabId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSlabId(null);
                    setSlabForm({
                      id: "",
                      name: "",
                      category: "NaattuMart",
                      unitLabel: "per pack",
                      retailPrice: 100,
                      moqLabel: "25 Packs",
                      marginPct: 35,
                      tiers: [
                        { minQtyLabel: "25–99 Packs", unitPrice: 74 },
                        { minQtyLabel: "100–499 Packs", unitPrice: 66 },
                        { minQtyLabel: "500+ Packs", unitPrice: 59 },
                      ],
                    });
                  }}
                  className="text-xs font-extrabold text-[var(--prylo-primary)]"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Product / Slab Name"
                value={slabForm.name}
                onChange={(e) => setSlabForm({ ...slabForm, name: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold sm:col-span-2"
              />
              <input
                type="text"
                placeholder="Category (e.g. NaattuMart)"
                value={slabForm.category}
                onChange={(e) => setSlabForm({ ...slabForm, category: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Unit Label (e.g. per jar)"
                value={slabForm.unitLabel}
                onChange={(e) => setSlabForm({ ...slabForm, unitLabel: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="MOQ Label (e.g. 25 Jars)"
                value={slabForm.moqLabel}
                onChange={(e) => setSlabForm({ ...slabForm, moqLabel: e.target.value })}
                className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="MRP ₹"
                  value={slabForm.retailPrice}
                  onChange={(e) =>
                    setSlabForm({ ...slabForm, retailPrice: Number(e.target.value) || 0 })
                  }
                  className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                />
                <input
                  type="number"
                  placeholder="Margin %"
                  value={slabForm.marginPct}
                  onChange={(e) =>
                    setSlabForm({ ...slabForm, marginPct: Number(e.target.value) || 0 })
                  }
                  className="h-10 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {slabForm.tiers.map((tier, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] space-y-1.5"
                >
                  <div className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--prylo-text-muted)]">
                    Tier {idx + 1}
                  </div>
                  <input
                    type="text"
                    placeholder="Qty Slab (e.g. 25–99)"
                    value={tier.minQtyLabel}
                    onChange={(e) => {
                      const nextTiers = slabForm.tiers.map((t, i) =>
                        i === idx ? { ...t, minQtyLabel: e.target.value } : t
                      );
                      setSlabForm({ ...slabForm, tiers: nextTiers });
                    }}
                    className="w-full h-8 px-2.5 rounded-lg bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-bold"
                  />
                  <input
                    type="number"
                    placeholder="Rate ₹"
                    value={tier.unitPrice}
                    onChange={(e) => {
                      const nextTiers = slabForm.tiers.map((t, i) =>
                        i === idx ? { ...t, unitPrice: Number(e.target.value) || 0 } : t
                      );
                      setSlabForm({ ...slabForm, tiers: nextTiers });
                    }}
                    className="w-full h-8 px-2.5 rounded-lg bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-bold tabular-nums"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!slabForm.name.trim()) return;
                upsertBulkSlab({
                  ...slabForm,
                  id: editingSlabId || `bulk-${Date.now()}`,
                  name: slabForm.name.trim(),
                });
                showToast(editingSlabId ? "Bulk slab updated" : "Bulk slab added");
                setEditingSlabId(null);
                setSlabForm({
                  id: "",
                  name: "",
                  category: "NaattuMart",
                  unitLabel: "per pack",
                  retailPrice: 100,
                  moqLabel: "25 Packs",
                  marginPct: 35,
                  tiers: [
                    { minQtyLabel: "25–99 Packs", unitPrice: 74 },
                    { minQtyLabel: "100–499 Packs", unitPrice: 66 },
                    { minQtyLabel: "500+ Packs", unitPrice: 59 },
                  ],
                });
              }}
              className="h-10 px-4 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{editingSlabId ? "Save Bulk Slab" : "Add Bulk Slab"}</span>
            </button>

            <div className="pt-2 divide-y divide-[var(--prylo-border)]/70">
              {bulkProgram.slabs.map((slab) => (
                <div
                  key={slab.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[var(--prylo-text)] truncate">
                      {slab.name} · {slab.category}
                    </div>
                    <div className="text-[11px] font-semibold text-[var(--prylo-text-muted)]">
                      MOQ {slab.moqLabel} · MRP ₹{slab.retailPrice} · Up to {slab.marginPct}% margin
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlabId(slab.id);
                        setSlabForm(slab);
                      }}
                      className="text-xs font-extrabold text-[var(--prylo-primary)] px-2 py-1"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteBulkSlab(slab.id);
                        showToast("Bulk slab removed");
                      }}
                      className="text-xs font-extrabold text-[#B3261E] px-2 py-1"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submitted Bulk Inquiries */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
              Submitted Customer Bulk Inquiries ({bulkInquiries.length})
            </h2>
            {bulkInquiries.length === 0 ? (
              <p className="text-xs font-semibold text-[var(--prylo-text-muted)] py-2">
                No bulk inquiries submitted yet. Requests submitted from the Prylo Bulk Program page appear here.
              </p>
            ) : (
              <div className="divide-y divide-[var(--prylo-border)]/70">
                {bulkInquiries.map((inq) => (
                  <div key={inq.id} className="py-3 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[var(--prylo-text)]">
                        {inq.businessOrCustomerName} · {inq.phone}
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) => {
                          updateBulkInquiryStatus(inq.id, e.target.value);
                          showToast("Inquiry status updated");
                        }}
                        className="h-8 px-2.5 rounded-lg bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-[11px] font-extrabold text-[var(--prylo-text)]"
                      >
                        <option value="New Inquiry">New Inquiry</option>
                        <option value="Quote Sent">Quote Sent</option>
                        <option value="Order Confirmed">Order Confirmed</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                    <div className="text-[11px] font-bold text-[var(--prylo-primary)]">
                      {inq.productOrCategory} · Qty: {inq.estimatedQuantity} · {inq.district}
                    </div>
                    {inq.notes && (
                      <p className="text-[11px] font-semibold text-[var(--prylo-text-muted)]">
                        Note: {inq.notes}
                      </p>
                    )}
                    <div className="text-[10px] font-semibold text-[var(--prylo-text-muted)]">
                      Ref: {inq.id} · {new Date(inq.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: LOGO, THEME & RESET */}
      {tab === "theme" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
              Header Brand Logo / Custom Icon Upload
            </h2>

            <div className="rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] p-3 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="w-24 h-14 rounded-xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] overflow-hidden flex items-center justify-center shrink-0 p-1.5">
                {brandLogo.imageUrl ? (
                  <img
                    src={brandLogo.imageUrl}
                    alt="Brand logo preview"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <ImageIcon className="w-5 h-5 text-[var(--prylo-text-muted)]" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileUpload}
                    aria-label="Upload Brand Logo from device"
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] text-[var(--prylo-on-primary)] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo from Device</span>
                  </button>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--prylo-surface)] text-[var(--prylo-primary)]">
                    {brandLogo.imageUrl
                      ? brandLogo.imageUrl.startsWith("data:image/")
                        ? "Device Logo Active"
                        : "URL / Saved Logo Active"
                      : "Built-in Bag-P Icon"}
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="Or paste Brand Logo Image URL (https://...)"
                  value={brandLogo.imageUrl.startsWith("data:image/") ? "" : brandLogo.imageUrl}
                  onChange={(e) =>
                    updateBrandLogo({ ...brandLogo, imageUrl: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-semibold text-[var(--prylo-text)] placeholder:text-[var(--prylo-text-muted)]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  updateBrandLogo({ ...brandLogo, isFullLockup: !brandLogo.isFullLockup });
                  showToast("Logo display mode updated");
                }}
                className="h-10 px-3.5 rounded-xl bg-[var(--prylo-surface)] text-[var(--prylo-text)] text-xs font-extrabold"
              >
                Mode: {brandLogo.isFullLockup ? "Full Logo Lockup" : "Square Icon + Prylo Text"}
              </button>

              <button
                type="button"
                onClick={() => {
                  updateBrandLogo({ imageUrl: "", isFullLockup: false });
                  showToast("Using built-in sharp Prylo Bag-P icon");
                }}
                className="h-10 px-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-[var(--prylo-text)] text-xs font-bold"
              >
                Use Built-in Bag-P Icon
              </button>

              <button
                type="button"
                onClick={() => {
                  updateBrandLogo(INITIAL_BRAND_LOGO);
                  showToast("Restored Prylo uploaded logo");
                }}
                className="h-10 px-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-[var(--prylo-text)] text-xs font-bold"
              >
                Restore Original Prylo Logo
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-4">
            <h2 className="text-sm font-extrabold text-[var(--prylo-text)]">
              Butterscotch &amp; Cream CSS Tokens
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ["Primary", "primary"],
                  ["Background", "bg"],
                  ["Surface", "surface"],
                  ["Card", "card"],
                  ["Text", "text"],
                  ["Border", "border"],
                ] as const
              ).map(([label, key]) => (
                <label key={key} className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="color"
                    value={theme[key]}
                    onChange={(e) => updateTheme({ [key]: e.target.value })}
                    className="w-9 h-9 rounded-lg border border-[var(--prylo-border)] cursor-pointer"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--prylo-border)]">
              <button
                type="button"
                onClick={resetAllStoreData}
                className="h-11 px-4 rounded-xl bg-[#FDF2F2] border border-[#F5C2C0] text-[#B3261E] text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Storefront &amp; Theme to Defaults</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
