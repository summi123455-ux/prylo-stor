export type PricingMode = "weight" | "kids_dress" | "unit";

export type BannerTargetType = "category" | "subcategory" | "product" | "page";

export interface ThemeTokens {
  primary: string;
  primaryHover: string;
  onPrimary: string;
  bg: string;
  surface: string;
  card: string;
  border: string;
  text: string;
  textMuted: string;
}

export interface DistrictConfig {
  id: string;
  name: string;
  deliveryEta: string;
  deliveryFee: number;
  freeDeliveryAbove: number;
  available: boolean;
}

export interface SubCategory {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  pageNumber?: number;
}

export interface Category {
  id: string;
  name: string;
  shortLabel: string;
  isTopStrip: boolean;
  sortOrder: number;
  accentLabel: string;
  image: string;
  pageNumber?: number;
}

export interface WeightPriceOption {
  grams: number;
  label: string;
  enabled: boolean;
  price: number;
  mrp: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  subCategoryId: string;
  dealCategoryIds: string[];
  pricingMode: PricingMode;
  /** For 'weight': price for baseWeightGrams (defaults to 100g). For 'kids_dress' or 'unit': price per unit. */
  basePrice: number;
  /** For 'weight': MRP for baseWeightGrams (defaults to 100g). For 'kids_dress' or 'unit': MRP per unit. */
  mrp: number;
  /** Reference weight in grams for basePrice (e.g. 300 for 300g masalas, 1000 for 1kg honey). Defaults to 100. */
  baseWeightGrams?: number;
  /** Optional per-weight pricing & availability for 100g–1kg weight mode */
  weightOptions?: WeightPriceOption[];
  inStock: boolean;
  stockCount: number;
  image: string;
  images?: string[];
  shortTag?: string;
  highlights: string[];
  description: string;
  /** Optional variant options for 'unit' or 'kids_dress' */
  colors?: string[];
  sizes?: string[];
  variants?: string[];
  pageNumber: number;
}

export interface HeroBanner {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  categoryId?: string;
  targetType: BannerTargetType;
  targetId: string;
}

export interface MovingBanner {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  categoryId?: string;
  targetType: BannerTargetType;
  targetId: string;
}

export interface NineSixteenBanner {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  categoryId?: string;
  targetType: BannerTargetType;
  targetId: string;
}

export interface DynamicPageConfig {
  pageNumber: number;
  title: string;
  subtitle: string;
  bannerText: string;
  categoryId?: string;
  subCategoryId?: string;
  featuredProductIds: string[];
}

export interface PryloFAQ {
  id: string;
  question: string;
  answer: string;
}

export interface PryloAIConfig {
  bannerTitle: string;
  bannerSubtitle: string;
  welcomeMessage: string;
  faqs: PryloFAQ[];
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  quantity: number;
  selectedWeightGrams?: number;
  selectedSize?: string;
  selectedColor?: string;
  selectedVariant?: string;
  unitPrice: number;
  unitMrp: number;
  variantLabel: string;
}

export interface OrderAddress {
  customerName: string;
  phone: string;
  addressLine: string;
  pincode: string;
  district: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: string;
  items: {
    productId: string;
    name: string;
    image: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  address: OrderAddress;
}

export interface BrandLogoConfig {
  imageUrl: string;
  isFullLockup: boolean;
}

export interface PryloVideoItem {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  thumbnail: string;
  videoUrl?: string;
  targetType: BannerTargetType;
  targetId: string;
}

export interface BulkTier {
  minQtyLabel: string;
  unitPrice: number;
}

export interface BulkProductSlab {
  id: string;
  name: string;
  category: string;
  unitLabel: string;
  retailPrice: number;
  moqLabel: string;
  marginPct: number;
  tiers: BulkTier[];
}

export interface BulkProgramConfig {
  badgeText: string;
  bannerTitle: string;
  bannerSubtitle: string;
  ctaLabel: string;
  heroHeadline: string;
  heroDescription: string;
  slabs: BulkProductSlab[];
}

export interface BulkInquiryRecord {
  id: string;
  createdAt: string;
  businessOrCustomerName: string;
  phone: string;
  district: string;
  productOrCategory: string;
  estimatedQuantity: string;
  notes: string;
  status: string;
}

export type AppRoute =
  | { view: "home" }
  | { view: "categories"; categoryId?: string; subCategoryId?: string }
  | { view: "videos" }
  | { view: "bulk" }
  | { view: "product"; productId: string }
  | { view: "page"; pageNumber: number }
  | { view: "cart" }
  | {
      view: "account";
      section?: "overview" | "orders" | "wishlist" | "privacy" | "terms" | "refund";
    }
  | { view: "search"; query: string }
  | { view: "admin" };
