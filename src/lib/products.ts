import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_GENDER } from "./product-gender";
import { PRODUCT_EXTRAS } from "./product-extras";
import { ADDED_PRODUCTS } from "./product-additions";
import { loadMartHouse } from "./product-marthouse";
import { productImage } from "./product-images";
import { MART_HOUSE_PRICES, OTHER_STORE_PRICES } from "./product-marthouse-prices";

export type Product = {
  id: number;
  brand: string;
  name: string;
  size_ml: number | null;
  category: string;
  brand_type: string;
  price_aed: number | null;
  sale_price_aed: number | null;
  image_url: string | null;
  gender: string | null;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_trending: boolean;
  created_at: string;
  /** Written description (from product-extras), or null. */
  description?: string | null;
  /** Top, heart and base notes, where known. */
  notes?: [string, string, string] | null;
};

/** True when at least one product matches these shop filters (used to hide empty links). */
export function hasMatches(list: Product[], f: ShopFilters): boolean {
  return filterProducts(list, f).length > 0;
}

/**
 * Catalogue rules: the shop sells single perfumes only, one listing per scent.
 * Gift sets are hidden, as are duplicate rows of a scent already listed
 * (225 = 3 Club de Nuit Iconic, 224 = 40 Club de Nuit Intense Man, 65 = 36 Crystal Noir,
 * 201 = 5 212 Men NYC) and the non-specific "Assorted" rows (229 Kayali, 262 Jaguar).
 */
const HIDDEN_IDS = new Set([65, 201, 224, 225, 229, 262]);
export function isListed(p: { id: number; category: string }): boolean {
  return p.category !== "Gift Set" && !HIDDEN_IDS.has(p.id);
}

async function loadAllProducts(): Promise<Product[]> {
    const [{ data, error }, martHouse] = await Promise.all([
      supabase.from("products").select("*").order("id").range(0, 4999),
      loadMartHouse(),
    ]);
    if (error) throw new Error("Could not load products");
    const fromDb = (data ?? [])
      .filter((p) => isListed(p))
      .map((p) => {
        const extra = PRODUCT_EXTRAS[p.id];
        const usesStartingPrice = p.price_aed == null && extra?.price != null;
        return {
        ...p,
        gender: p.gender ?? DEFAULT_GENDER[p.id] ?? null,
        description: extra?.description ?? null,
        notes: extra?.notes ?? null,
        // A starting price is for a specific bottle size, so show that size with it.
        size_ml: usesStartingPrice && extra?.size ? extra.size : p.size_ml,
        price_aed: p.price_aed == null ? (extra?.price ?? null) : Number(p.price_aed),
        sale_price_aed: p.sale_price_aed == null ? null : Number(p.sale_price_aed),
      };
      }) as Product[];
    const ids = new Set(fromDb.map((p) => p.id));
    const added = ADDED_PRODUCTS.filter((p) => !ids.has(p.id));
    for (const p of added) ids.add(p.id);
    // Perfumes Mart House also sells take Mart House's price (and the bottle size that price is for).
    const priced = [...fromDb, ...added].map((p) => {
      const mh = MART_HOUSE_PRICES[p.id] ?? (p.price_aed == null ? OTHER_STORE_PRICES[p.id] : undefined);
      return mh ? { ...p, price_aed: mh[0], sale_price_aed: null, size_ml: mh[1] ?? p.size_ml } : p;
    });
    return [...priced, ...martHouse.filter((p) => !ids.has(p.id))];
}

/** Everything in the catalogue, including perfumes without a photo (used by /admin). */
export const allProductsQuery = queryOptions({
  queryKey: ["products", "all"],
  queryFn: loadAllProducts,
  staleTime: 60_000,
});

/** What the shop shows: only perfumes that have a photo. */
export const productsQuery = queryOptions({
  queryKey: ["products", "shop"],
  queryFn: async (): Promise<Product[]> => (await loadAllProducts()).filter((p) => productImage(p) != null),
  staleTime: 60_000,
});

/** The price the customer pays, or null when the price is on request. */
export function effectivePrice(p: Pick<Product, "price_aed" | "sale_price_aed">): number | null {
  if (p.price_aed == null) return null;
  if (p.sale_price_aed != null && p.sale_price_aed < p.price_aed) return p.sale_price_aed;
  return p.price_aed;
}

export function isOnSale(p: Pick<Product, "price_aed" | "sale_price_aed">) {
  return p.price_aed != null && p.sale_price_aed != null && p.sale_price_aed < p.price_aed;
}

export function percentOff(p: Pick<Product, "price_aed" | "sale_price_aed">): number {
  if (!isOnSale(p)) return 0;
  return Math.round((1 - p.sale_price_aed! / p.price_aed!) * 100);
}

export function formatAED(n: number) {
  return `AED ${n.toLocaleString("en-AE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function concentration(name: string): string | null {
  const m = name.match(/\b(EDP|EDT|EDC|Parfum|Extrait|Elixir|Perfume Oil|Attar)\b/i);
  return m ? m[1]!.toUpperCase().replace("PARFUM", "Parfum") : null;
}

export function sizeLine(p: Pick<Product, "name" | "size_ml">) {
  const c = concentration(p.name);
  const s = p.size_ml ? `${p.size_ml}ml` : null;
  return [c, s].filter(Boolean).join(" | ");
}

export type ShopFilters = {
  q?: string;
  brand?: string;
  type?: string; // Arabic | Designer
  gender?: string; // Men | Women | Unisex
  size?: number;
  min?: number;
  max?: number;
  category?: string; // Perfume | Gift Set
  flag?: string; // sale | best | new | trending
  sort?: string; // price-asc | price-desc | name | newest
};

export function filterProducts(list: Product[], f: ShopFilters): Product[] {
  const q = f.q?.trim().toLowerCase();
  let out = list.filter((p) => {
    if (q && !`${p.brand} ${p.name}`.toLowerCase().includes(q)) return false;
    if (f.brand && p.brand !== f.brand) return false;
    if (f.type && p.brand_type !== f.type) return false;
    if (f.gender && p.gender !== f.gender) return false;
    if (f.size && p.size_ml !== f.size) return false;
    if (f.category && p.category !== f.category) return false;
    if (f.flag === "sale" && !isOnSale(p)) return false;
    if (f.flag === "best" && !p.is_best_seller) return false;
    if (f.flag === "new" && !p.is_new_arrival) return false;
    if (f.flag === "trending" && !p.is_trending) return false;
    if (f.min != null || f.max != null) {
      const price = effectivePrice(p);
      if (price == null) return false;
      if (f.min != null && price < f.min) return false;
      if (f.max != null && price > f.max) return false;
    }
    return true;
  });
  const priceKey = (p: Product, dir: 1 | -1) => effectivePrice(p) ?? (dir === 1 ? Infinity : -Infinity);
  if (f.sort === "price-asc") out = [...out].sort((a, b) => priceKey(a, 1) - priceKey(b, 1));
  else if (f.sort === "price-desc") out = [...out].sort((a, b) => priceKey(b, -1) - priceKey(a, -1));
  else if (f.sort === "name") out = [...out].sort((a, b) => a.name.localeCompare(b.name));
  else if (f.sort === "newest") out = [...out].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id);
  return out;
}

/** Brands ranked by number of products. */
export function topBrands(list: Product[], n: number) {
  const counts = new Map<string, number>();
  for (const p of list) counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([b]) => b);
}

/** Brands grouped by type. With `limit`, keeps only the brands with the most products in each group. */
export function brandsByType(list: Product[], limit?: number) {
  const counts: Record<string, Map<string, number>> = { Designer: new Map(), Arabic: new Map() };
  for (const p of list) {
    const m = (counts[p.brand_type] ??= new Map());
    m.set(p.brand, (m.get(p.brand) ?? 0) + 1);
  }
  const out: Record<string, string[]> = {};
  for (const [k, m] of Object.entries(counts)) {
    let brands = [...m.entries()];
    if (limit) brands = brands.sort((a, b) => b[1] - a[1]).slice(0, limit);
    out[k] = brands.map(([b]) => b).sort((a, b) => a.localeCompare(b));
  }
  return out;
}

/** Fallback when no product has a flag set yet, so homepage sections are never empty. */
export function pick(list: Product[], pred: (p: Product) => boolean, fallback: (p: Product) => boolean, n = 12) {
  const hit = list.filter(pred);
  return (hit.length ? hit : list.filter(fallback)).slice(0, n);
}
