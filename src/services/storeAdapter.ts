import {
  DEFAULT_THEME,
  INITIAL_ALL_PRODUCTS_CARD_IDS,
  INITIAL_BRAND_LOGO,
  INITIAL_BULK_PROGRAM,
  INITIAL_CATEGORIES,
  INITIAL_DYNAMIC_PAGES,
  INITIAL_HERO_BANNERS,
  INITIAL_MOVING_BANNERS,
  INITIAL_NINE_SIXTEEN_BANNERS,
  INITIAL_PRODUCTS,
  INITIAL_PRYLO_AI,
  INITIAL_SUBCATEGORIES,
  INITIAL_VERTICAL_CARD_IDS,
  INITIAL_VIDEOS,
  KERALA_DISTRICTS,
} from "../data/seedData";
import {
  BrandLogoConfig,
  BulkInquiryRecord,
  BulkProgramConfig,
  CartItem,
  Category,
  DistrictConfig,
  DynamicPageConfig,
  HeroBanner,
  MovingBanner,
  NineSixteenBanner,
  OrderRecord,
  Product,
  PryloAIConfig,
  PryloVideoItem,
  SubCategory,
  ThemeTokens,
} from "../types/store";

export interface PersistedStoreState {
  theme: ThemeTokens;
  brandLogo: BrandLogoConfig;
  districts: DistrictConfig[];
  selectedDistrictId: string;
  categories: Category[];
  subCategories: SubCategory[];
  products: Product[];
  heroBanners: HeroBanner[];
  movingBanners: MovingBanner[];
  nineSixteenBanners: NineSixteenBanner[];
  verticalCardProductIds: string[];
  allProductsCardIds: string[];
  dynamicPages: Record<number, DynamicPageConfig>;
  pryloAI: PryloAIConfig;
  videos: PryloVideoItem[];
  bulkProgram: BulkProgramConfig;
  bulkInquiries: BulkInquiryRecord[];
  cart: CartItem[];
  wishlistIds: string[];
  orders: OrderRecord[];
}

/**
 * Pluggable persistence adapter interface.
 * Swap `localStorageAdapter` for a Cloud SQL / Firestore / REST API adapter
 * in the future without touching UI components or StoreContext consumers.
 */
export interface StoreDataAdapter {
  load: () => PersistedStoreState;
  save: (state: PersistedStoreState) => boolean;
  reset: () => PersistedStoreState;
}

const LEGACY_STORAGE_KEY = "prylo_store_state_v1";
const STORAGE_KEY = "prylo_store_state_v2";

export function createDefaultStoreState(): PersistedStoreState {
  return {
    theme: DEFAULT_THEME,
    brandLogo: INITIAL_BRAND_LOGO,
    districts: KERALA_DISTRICTS,
    selectedDistrictId: "ernakulam",
    categories: INITIAL_CATEGORIES,
    subCategories: INITIAL_SUBCATEGORIES,
    products: INITIAL_PRODUCTS,
    heroBanners: INITIAL_HERO_BANNERS,
    movingBanners: INITIAL_MOVING_BANNERS,
    nineSixteenBanners: INITIAL_NINE_SIXTEEN_BANNERS,
    verticalCardProductIds: INITIAL_VERTICAL_CARD_IDS,
    allProductsCardIds: INITIAL_ALL_PRODUCTS_CARD_IDS,
    dynamicPages: INITIAL_DYNAMIC_PAGES,
    pryloAI: INITIAL_PRYLO_AI,
    videos: INITIAL_VIDEOS,
    bulkProgram: INITIAL_BULK_PROGRAM,
    bulkInquiries: [],
    cart: [],
    wishlistIds: ["prod-majboos-masala", "prod-real-wayanad-honey", "prod-gift-chocolate"],
    orders: [],
  };
}

export const localStorageAdapter: StoreDataAdapter = {
  load(): PersistedStoreState {
    const defaults = createDefaultStoreState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // One-time clean transition from v1: preserve user orders, inquiries, and custom logo while replacing all dummy catalog data
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
          try {
            const legacy = JSON.parse(legacyRaw) as Partial<PersistedStoreState>;
            return {
              ...defaults,
              brandLogo: legacy.brandLogo
                ? { ...defaults.brandLogo, ...legacy.brandLogo }
                : defaults.brandLogo,
              selectedDistrictId: legacy.selectedDistrictId || defaults.selectedDistrictId,
              bulkInquiries: Array.isArray(legacy.bulkInquiries) ? legacy.bulkInquiries : [],
              orders: Array.isArray(legacy.orders) ? legacy.orders : [],
            };
          } catch {
            return defaults;
          }
        }
        return defaults;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedStoreState>;
      const resolvedProducts = parsed.products?.length ? parsed.products : defaults.products;
      return {
        theme: { ...defaults.theme, ...(parsed.theme || {}) },
        brandLogo: parsed.brandLogo
          ? { ...defaults.brandLogo, ...parsed.brandLogo }
          : defaults.brandLogo,
        districts: parsed.districts?.length ? parsed.districts : defaults.districts,
        selectedDistrictId: parsed.selectedDistrictId || defaults.selectedDistrictId,
        categories: parsed.categories?.length ? parsed.categories : defaults.categories,
        subCategories: parsed.subCategories?.length
          ? parsed.subCategories
          : defaults.subCategories,
        products: resolvedProducts,
        heroBanners: parsed.heroBanners?.length ? parsed.heroBanners : defaults.heroBanners,
        movingBanners: parsed.movingBanners?.length ? parsed.movingBanners : defaults.movingBanners,
        nineSixteenBanners: parsed.nineSixteenBanners?.length
          ? parsed.nineSixteenBanners
          : defaults.nineSixteenBanners,
        verticalCardProductIds: Array.isArray(parsed.verticalCardProductIds)
          ? parsed.verticalCardProductIds
          : defaults.verticalCardProductIds,
        allProductsCardIds: Array.isArray(parsed.allProductsCardIds)
          ? parsed.allProductsCardIds
          : resolvedProducts.map((p) => p.id),
        dynamicPages: parsed.dynamicPages || defaults.dynamicPages,
        pryloAI: parsed.pryloAI || defaults.pryloAI,
        videos: parsed.videos?.length ? parsed.videos : defaults.videos,
        bulkProgram: parsed.bulkProgram
          ? {
              ...defaults.bulkProgram,
              ...parsed.bulkProgram,
              slabs: parsed.bulkProgram.slabs?.length
                ? parsed.bulkProgram.slabs
                : defaults.bulkProgram.slabs,
            }
          : defaults.bulkProgram,
        bulkInquiries: Array.isArray(parsed.bulkInquiries)
          ? parsed.bulkInquiries
          : defaults.bulkInquiries,
        cart: Array.isArray(parsed.cart) ? parsed.cart : defaults.cart,
        wishlistIds: Array.isArray(parsed.wishlistIds) ? parsed.wishlistIds : defaults.wishlistIds,
        orders: Array.isArray(parsed.orders) ? parsed.orders : defaults.orders,
      };
    } catch {
      return defaults;
    }
  },

  save(state: PersistedStoreState): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      // Ignore storage quota errors safely
      return false;
    }
  },

  reset(): PersistedStoreState {
    const defaults = createDefaultStoreState();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
    } catch {
      // Ignore storage quota errors safely
    }
    return defaults;
  },
};
