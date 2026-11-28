import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { KERALA_DISTRICTS } from "../data/seedData";
import {
  localStorageAdapter,
  PersistedStoreState,
} from "../services/storeAdapter";
import {
  AppRoute,
  BannerTargetType,
  BrandLogoConfig,
  BulkInquiryRecord,
  BulkProductSlab,
  BulkProgramConfig,
  CartItem,
  Category,
  DistrictConfig,
  DynamicPageConfig,
  HeroBanner,
  MovingBanner,
  NineSixteenBanner,
  OrderAddress,
  OrderRecord,
  Product,
  PryloAIConfig,
  PryloVideoItem,
  SubCategory,
  ThemeTokens,
} from "../types/store";

interface StoreContextValue extends PersistedStoreState {
  route: AppRoute;
  canGoBack: boolean;
  navigate: (next: AppRoute) => void;
  goBack: () => void;
  navigateTarget: (targetType: BannerTargetType, targetId: string) => void;
  setSelectedDistrictId: (id: string) => void;
  selectedDistrict: DistrictConfig;
  isAIChatOpen: boolean;
  setAIChatOpen: (open: boolean) => void;
  isDistrictModalOpen: boolean;
  setDistrictModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Cart & Wishlist & Orders
  addToCart: (item: Omit<CartItem, "cartItemId">) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  placeOrder: (address: OrderAddress) => OrderRecord;
  deleteAccountData: () => void;

  // Page 1-100 resolver
  getPageConfig: (pageNumber: number) => DynamicPageConfig;

  // Admin Mutations
  updateTheme: (patch: Partial<ThemeTokens>) => void;
  updateBrandLogo: (logo: BrandLogoConfig) => void;
  upsertProduct: (product: Product) => boolean;
  deleteProduct: (productId: string) => void;
  upsertCategory: (cat: Category) => void;
  deleteCategory: (categoryId: string) => void;
  upsertSubCategory: (sub: SubCategory) => void;
  deleteSubCategory: (subId: string) => void;
  upsertHeroBanner: (banner: HeroBanner) => boolean;
  deleteHeroBanner: (bannerId: string) => void;
  upsertMovingBanner: (banner: MovingBanner) => boolean;
  deleteMovingBanner: (bannerId: string) => void;
  upsertNineSixteenBanner: (banner: NineSixteenBanner) => boolean;
  deleteNineSixteenBanner: (bannerId: string) => void;
  setVerticalCardProductIds: (ids: string[]) => void;
  setAllProductsCardIds: (ids: string[]) => void;
  upsertDynamicPage: (page: DynamicPageConfig) => void;
  updateDistrict: (district: DistrictConfig) => void;
  updatePryloAI: (config: PryloAIConfig) => void;
  upsertVideo: (video: PryloVideoItem) => void;
  deleteVideo: (videoId: string) => void;
  updateBulkProgram: (config: BulkProgramConfig) => void;
  upsertBulkSlab: (slab: BulkProductSlab) => void;
  deleteBulkSlab: (slabId: string) => void;
  submitBulkInquiry: (
    inquiry: Omit<BulkInquiryRecord, "id" | "createdAt" | "status">
  ) => BulkInquiryRecord;
  updateBulkInquiryStatus: (id: string, status: string) => void;
  resetAllStoreData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedStoreState>(() => localStorageAdapter.load());
  const [history, setHistory] = useState<AppRoute[]>([{ view: "home" }]);
  const [isAIChatOpen, setAIChatOpen] = useState(false);
  const [isDistrictModalOpen, setDistrictModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorageAdapter.save(state);
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const route = history[history.length - 1] || { view: "home" };
  const canGoBack = history.length > 1;

  const navigate = useCallback((next: AppRoute) => {
    setHistory((prev) => {
      const top = prev[prev.length - 1];
      if (JSON.stringify(top) === JSON.stringify(next)) return prev;
      // Keep top-level tab switches tidy when tapping root tabs
      if (next.view === "home") return [{ view: "home" }];
      return [...prev.slice(-24), next];
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ view: "home" }]));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const navigateTarget = useCallback(
    (targetType: BannerTargetType, targetId: string) => {
      if (targetType === "category") {
        navigate({
          view: "categories",
          categoryId: targetId === "all" ? undefined : targetId,
        });
      } else if (targetType === "subcategory") {
        const sub = state.subCategories.find((s) => s.id === targetId);
        navigate({
          view: "categories",
          categoryId: sub?.categoryId,
          subCategoryId: targetId,
        });
      } else if (targetType === "product") {
        navigate({ view: "product", productId: targetId });
      } else if (targetType === "page") {
        const num = Math.min(100, Math.max(1, Number(targetId) || 1));
        navigate({ view: "page", pageNumber: num });
      }
    },
    [navigate, state.subCategories]
  );

  const selectedDistrict = useMemo(
    () =>
      state.districts.find((d) => d.id === state.selectedDistrictId) || state.districts[7] || KERALA_DISTRICTS[7],
    [state.districts, state.selectedDistrictId]
  );

  const setSelectedDistrictId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, selectedDistrictId: id }));
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, "cartItemId">) => {
      const key = `${item.productId}__${item.selectedWeightGrams || ""}__${item.selectedSize || ""}__${item.selectedColor || ""}__${item.selectedVariant || ""}`;
      setState((prev) => {
        const existing = prev.cart.find((c) => c.cartItemId === key);
        if (existing) {
          return {
            ...prev,
            cart: prev.cart.map((c) =>
              c.cartItemId === key ? { ...c, quantity: c.quantity + item.quantity } : c
            ),
          };
        }
        return {
          ...prev,
          cart: [...prev.cart, { ...item, cartItemId: key }],
        };
      });
      showToast("Added to Prylo Cart");
    },
    [showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((c) => (c.cartItemId === cartItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    }));
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.cartItemId !== cartItemId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setState((prev) => {
        const exists = prev.wishlistIds.includes(productId);
        const nextIds = exists
          ? prev.wishlistIds.filter((id) => id !== productId)
          : [...prev.wishlistIds, productId];
        return { ...prev, wishlistIds: nextIds };
      });
      showToast("Updated Wishlist");
    },
    [showToast]
  );

  const placeOrder = useCallback(
    (address: OrderAddress): OrderRecord => {
      const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const dist = state.districts.find((d) => d.name === address.district) || selectedDistrict;
      const deliveryFee = subtotal >= dist.freeDeliveryAbove ? 0 : dist.deliveryFee;
      const order: OrderRecord = {
        id: `PRY-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString(),
        status: `Confirmed · Est. ${dist.deliveryEta} to ${address.district}`,
        items: state.cart.map((c) => {
          const prod = state.products.find((p) => p.id === c.productId);
          return {
            productId: c.productId,
            name: prod?.name || "Prylo Product",
            image: prod?.image || "",
            variantLabel: c.variantLabel,
            quantity: c.quantity,
            unitPrice: c.unitPrice,
          };
        }),
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        address,
      };
      setState((prev) => ({
        ...prev,
        orders: [order, ...prev.orders],
        cart: [],
      }));
      return order;
    },
    [selectedDistrict, state.cart, state.districts, state.products]
  );

  const deleteAccountData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cart: [],
      wishlistIds: [],
      orders: [],
    }));
    showToast("Account orders, cart & saved items deleted");
  }, [showToast]);

  const getPageConfig = useCallback(
    (pageNumber: number): DynamicPageConfig => {
      const clamped = Math.min(100, Math.max(1, Math.round(pageNumber)));
      const configured = state.dynamicPages[clamped];
      if (configured) return configured;

      const assignedProducts = state.products.filter((p) => p.pageNumber === clamped);
      const assignedCategory = state.categories.find((c) => c.pageNumber === clamped);
      const assignedSub = state.subCategories.find((s) => s.pageNumber === clamped);

      return {
        pageNumber: clamped,
        title: assignedCategory
          ? `Page ${clamped} · ${assignedCategory.name}`
          : assignedSub
            ? `Page ${clamped} · ${assignedSub.name}`
            : `Page ${clamped} · Prylo Curated Showcase`,
        subtitle: assignedSub
          ? assignedSub.description
          : `Browse curated Kerala essentials & offers assigned to Page ${clamped} of 100.`,
        bannerText: "Configured via Prylo Dynamic Page System (Pages 1–100).",
        categoryId: assignedCategory?.id || assignedSub?.categoryId,
        subCategoryId: assignedSub?.id,
        featuredProductIds:
          assignedProducts.length > 0
            ? assignedProducts.map((p) => p.id)
            : state.products.slice((clamped % Math.max(1, state.products.length - 3)), (clamped % Math.max(1, state.products.length - 3)) + 4).map((p) => p.id),
      };
    },
    [state.categories, state.dynamicPages, state.products, state.subCategories]
  );

  // Admin mutations
  const updateTheme = useCallback((patch: Partial<ThemeTokens>) => {
    setState((prev) => ({ ...prev, theme: { ...prev.theme, ...patch } }));
  }, []);

  const updateBrandLogo = useCallback((brandLogo: BrandLogoConfig) => {
    setState((prev) => ({ ...prev, brandLogo }));
  }, []);

  const upsertProduct = useCallback(
    (product: Product): boolean => {
      const exists = state.products.some((p) => p.id === product.id);
      const next: PersistedStoreState = {
        ...state,
        products: exists
          ? state.products.map((p) => (p.id === product.id ? product : p))
          : [product, ...state.products],
        allProductsCardIds: exists
          ? state.allProductsCardIds
          : [product.id, ...state.allProductsCardIds],
      };
      const saved = localStorageAdapter.save(next);
      setState(next);
      return saved;
    },
    [state]
  );

  const deleteProduct = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
      verticalCardProductIds: prev.verticalCardProductIds.filter((id) => id !== productId),
      allProductsCardIds: prev.allProductsCardIds.filter((id) => id !== productId),
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  }, []);

  const upsertCategory = useCallback((cat: Category) => {
    setState((prev) => {
      const exists = prev.categories.some((c) => c.id === cat.id);
      return {
        ...prev,
        categories: exists
          ? prev.categories.map((c) => (c.id === cat.id ? cat : c))
          : [...prev.categories, cat],
      };
    });
  }, []);

  const deleteCategory = useCallback((categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
  }, []);

  const upsertSubCategory = useCallback((sub: SubCategory) => {
    setState((prev) => {
      const exists = prev.subCategories.some((s) => s.id === sub.id);
      return {
        ...prev,
        subCategories: exists
          ? prev.subCategories.map((s) => (s.id === sub.id ? sub : s))
          : [...prev.subCategories, sub],
      };
    });
  }, []);

  const deleteSubCategory = useCallback((subId: string) => {
    setState((prev) => ({
      ...prev,
      subCategories: prev.subCategories.filter((s) => s.id !== subId),
    }));
  }, []);

  const upsertHeroBanner = useCallback(
    (banner: HeroBanner): boolean => {
      const exists = state.heroBanners.some((b) => b.id === banner.id);
      const next: PersistedStoreState = {
        ...state,
        heroBanners: exists
          ? state.heroBanners.map((b) => (b.id === banner.id ? banner : b))
          : [...state.heroBanners, banner],
      };
      const saved = localStorageAdapter.save(next);
      setState(next);
      return saved;
    },
    [state]
  );

  const deleteHeroBanner = useCallback((bannerId: string) => {
    setState((prev) => ({
      ...prev,
      heroBanners: prev.heroBanners.filter((b) => b.id !== bannerId),
    }));
  }, []);

  const upsertMovingBanner = useCallback(
    (banner: MovingBanner): boolean => {
      const exists = state.movingBanners.some((b) => b.id === banner.id);
      const next: PersistedStoreState = {
        ...state,
        movingBanners: exists
          ? state.movingBanners.map((b) => (b.id === banner.id ? banner : b))
          : [...state.movingBanners, banner],
      };
      const saved = localStorageAdapter.save(next);
      setState(next);
      return saved;
    },
    [state]
  );

  const deleteMovingBanner = useCallback((bannerId: string) => {
    setState((prev) => ({
      ...prev,
      movingBanners: prev.movingBanners.filter((b) => b.id !== bannerId),
    }));
  }, []);

  const upsertNineSixteenBanner = useCallback(
    (banner: NineSixteenBanner): boolean => {
      const exists = state.nineSixteenBanners.some((b) => b.id === banner.id);
      const next: PersistedStoreState = {
        ...state,
        nineSixteenBanners: exists
          ? state.nineSixteenBanners.map((b) => (b.id === banner.id ? banner : b))
          : [...state.nineSixteenBanners, banner],
      };
      const saved = localStorageAdapter.save(next);
      setState(next);
      return saved;
    },
    [state]
  );

  const deleteNineSixteenBanner = useCallback((bannerId: string) => {
    setState((prev) => ({
      ...prev,
      nineSixteenBanners: prev.nineSixteenBanners.filter((b) => b.id !== bannerId),
    }));
  }, []);

  const setVerticalCardProductIds = useCallback((ids: string[]) => {
    setState((prev) => ({ ...prev, verticalCardProductIds: ids }));
  }, []);

  const setAllProductsCardIds = useCallback((ids: string[]) => {
    setState((prev) => ({ ...prev, allProductsCardIds: ids }));
  }, []);

  const upsertDynamicPage = useCallback((page: DynamicPageConfig) => {
    setState((prev) => ({
      ...prev,
      dynamicPages: {
        ...prev.dynamicPages,
        [page.pageNumber]: page,
      },
    }));
  }, []);

  const updateDistrict = useCallback((district: DistrictConfig) => {
    setState((prev) => ({
      ...prev,
      districts: prev.districts.map((d) => (d.id === district.id ? district : d)),
    }));
  }, []);

  const updatePryloAI = useCallback((config: PryloAIConfig) => {
    setState((prev) => ({ ...prev, pryloAI: config }));
  }, []);

  const upsertVideo = useCallback((video: PryloVideoItem) => {
    setState((prev) => {
      const exists = prev.videos.some((v) => v.id === video.id);
      return {
        ...prev,
        videos: exists
          ? prev.videos.map((v) => (v.id === video.id ? video : v))
          : [video, ...prev.videos],
      };
    });
  }, []);

  const deleteVideo = useCallback((videoId: string) => {
    setState((prev) => ({
      ...prev,
      videos: prev.videos.filter((v) => v.id !== videoId),
    }));
  }, []);

  const updateBulkProgram = useCallback((bulkProgram: BulkProgramConfig) => {
    setState((prev) => ({ ...prev, bulkProgram }));
  }, []);

  const upsertBulkSlab = useCallback((slab: BulkProductSlab) => {
    setState((prev) => {
      const exists = prev.bulkProgram.slabs.some((s) => s.id === slab.id);
      return {
        ...prev,
        bulkProgram: {
          ...prev.bulkProgram,
          slabs: exists
            ? prev.bulkProgram.slabs.map((s) => (s.id === slab.id ? slab : s))
            : [...prev.bulkProgram.slabs, slab],
        },
      };
    });
  }, []);

  const deleteBulkSlab = useCallback((slabId: string) => {
    setState((prev) => ({
      ...prev,
      bulkProgram: {
        ...prev.bulkProgram,
        slabs: prev.bulkProgram.slabs.filter((s) => s.id !== slabId),
      },
    }));
  }, []);

  const submitBulkInquiry = useCallback(
    (inquiry: Omit<BulkInquiryRecord, "id" | "createdAt" | "status">): BulkInquiryRecord => {
      const record: BulkInquiryRecord = {
        ...inquiry,
        id: `BLK-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString(),
        status: "New Inquiry",
      };
      setState((prev) => ({
        ...prev,
        bulkInquiries: [record, ...prev.bulkInquiries],
      }));
      showToast("Bulk Inquiry Submitted");
      return record;
    },
    [showToast]
  );

  const updateBulkInquiryStatus = useCallback((id: string, status: string) => {
    setState((prev) => ({
      ...prev,
      bulkInquiries: prev.bulkInquiries.map((inq) =>
        inq.id === id ? { ...inq, status } : inq
      ),
    }));
  }, []);

  const resetAllStoreData = useCallback(() => {
    const defaults = localStorageAdapter.reset();
    setState(defaults);
    showToast("Store reset to initial Prylo catalog");
  }, [showToast]);

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      route,
      canGoBack,
      navigate,
      goBack,
      navigateTarget,
      setSelectedDistrictId,
      selectedDistrict,
      isAIChatOpen,
      setAIChatOpen,
      isDistrictModalOpen,
      setDistrictModalOpen,
      toastMessage,
      showToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      placeOrder,
      deleteAccountData,
      getPageConfig,
      updateTheme,
      updateBrandLogo,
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
      submitBulkInquiry,
      updateBulkInquiryStatus,
      resetAllStoreData,
    }),
    [
      state,
      route,
      canGoBack,
      navigate,
      goBack,
      navigateTarget,
      setSelectedDistrictId,
      selectedDistrict,
      isAIChatOpen,
      isDistrictModalOpen,
      toastMessage,
      showToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      placeOrder,
      deleteAccountData,
      getPageConfig,
      updateTheme,
      updateBrandLogo,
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
      submitBulkInquiry,
      updateBulkInquiryStatus,
      resetAllStoreData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
