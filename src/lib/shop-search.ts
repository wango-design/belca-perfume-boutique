import type { ShopFilters } from "./products";

export type ShopSearch = {
  q?: string; brand?: string; type?: string; gender?: string; size?: string;
  min?: string; max?: string; category?: string; flag?: string; sort?: string;
};
const KEYS = ["q", "brand", "type", "gender", "size", "min", "max", "category", "flag", "sort"] as const;

export function validateShopSearch(raw: Record<string, unknown>): ShopSearch {
  const out: ShopSearch = {};
  for (const k of KEYS) {
    const v = raw[k];
    if (typeof v === "string" && v !== "") out[k] = v.slice(0, 100);
    else if (typeof v === "number") out[k] = String(v);
  }
  return out;
}

export function toFilters(s: ShopSearch): ShopFilters {
  const f: ShopFilters = {};
  const num = (v?: string) => (v != null && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : undefined);
  if (s.q) f.q = s.q;
  if (s.brand) f.brand = s.brand;
  if (s.type) f.type = s.type;
  if (s.gender) f.gender = s.gender;
  if (s.category) f.category = s.category;
  if (s.flag) f.flag = s.flag;
  if (s.sort) f.sort = s.sort;
  const size = num(s.size), min = num(s.min), max = num(s.max);
  if (size != null) f.size = size;
  if (min != null) f.min = min;
  if (max != null) f.max = max;
  return f;
}
