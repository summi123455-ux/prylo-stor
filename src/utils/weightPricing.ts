import { Product, WeightPriceOption } from "../types/store";

export const ALL_GRAM_WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000] as const;

export function formatWeightShortLabel(grams: number): string {
  return grams === 1000 ? "1kg" : `${grams}g`;
}

export function formatWeightFullLabel(grams: number): string {
  return grams === 1000 ? "1kg (1000g)" : `${grams}g`;
}

export function buildDefaultWeightOptions(
  basePrice: number,
  mrp: number,
  baseWeightGrams = 100
): WeightPriceOption[] {
  const safeWeight = Math.max(100, Number(baseWeightGrams) || 100);
  const safeBase = Math.max(1, Number(basePrice) || 0);
  const safeMrp = Math.max(safeBase, Number(mrp) || safeBase);

  return ALL_GRAM_WEIGHTS.map((grams) => ({
    grams,
    label: formatWeightShortLabel(grams),
    enabled: true,
    price: Math.round((grams / safeWeight) * safeBase),
    mrp: Math.round((grams / safeWeight) * safeMrp),
  }));
}

export function resolveWeightOptionsFromValues(
  basePrice: number,
  mrp: number,
  existing?: WeightPriceOption[],
  baseWeightGrams = 100
): WeightPriceOption[] {
  const defaults = buildDefaultWeightOptions(basePrice, mrp, baseWeightGrams);
  if (!existing || existing.length === 0) return defaults;

  const mapByGrams = new Map<number, WeightPriceOption>();
  existing.forEach((opt) => {
    mapByGrams.set(opt.grams, opt);
  });

  return defaults.map((def) => {
    const saved = mapByGrams.get(def.grams);
    if (!saved) return def;
    const price = Math.max(1, Number(saved.price) || def.price);
    const mrpVal = Math.max(price, Number(saved.mrp) || def.mrp);
    return {
      grams: def.grams,
      label: formatWeightShortLabel(def.grams),
      enabled: Boolean(saved.enabled),
      price,
      mrp: mrpVal,
    };
  });
}

export function resolveProductWeightOptions(product: Product): WeightPriceOption[] {
  return resolveWeightOptionsFromValues(
    product.basePrice,
    product.mrp,
    product.weightOptions,
    product.baseWeightGrams || 100
  );
}

export function getEnabledWeightOptions(product: Product): WeightPriceOption[] {
  const all = resolveProductWeightOptions(product);
  const enabled = all.filter((opt) => opt.enabled);
  return enabled.length > 0 ? enabled : all;
}

export function calculateWeightPricing(
  product: Product,
  grams: number
): { price: number; mrp: number; savings: number; pct: number } {
  const clamped = Math.min(1000, Math.max(100, grams));
  const baseWeight = Math.max(100, product.baseWeightGrams || 100);
  const options = resolveProductWeightOptions(product);
  const exact = options.find((opt) => opt.grams === clamped);

  const price = exact
    ? exact.price
    : Math.round((clamped / baseWeight) * product.basePrice);
  const mrp = exact
    ? exact.mrp
    : Math.round((clamped / baseWeight) * product.mrp);

  const savings = Math.max(0, mrp - price);
  const pct = mrp > 0 ? Math.round((savings / mrp) * 100) : 0;

  return { price, mrp, savings, pct };
}
