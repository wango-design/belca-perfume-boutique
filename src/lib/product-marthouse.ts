import type { Product } from "./products";

/**
 * Perfumes from the full Mart House catalogue (marthouse.co, downloaded 5 Dec 2026),
 * excluding gift sets, body mists, miniatures and scents already in the shop.
 * Stored compactly in public/data/marthouse.json and loaded with the catalogue:
 * [id, brand, name, size_ml, price_aed | null, gender (0 Women, 1 Unisex, 2 Men), type (0 Designer, 1 Arabic), notes | 0]
 * Where Mart House has no price, the price comes from V Perfumes or Al Hajis Perfumes (the cheaper, 6 Dec 2026).
 * Ids 29001+ are trending perfumes Mart House doesn't sell, priced from V Perfumes / Al Hajis.
 * A null price shows as "Price on request".
 */
type Row = [number, string, string, number | null, number | null, 0 | 1 | 2, 0 | 1, [string, string, string] | 0];

const KIND: Record<string, string> = { EDP: "eau de parfum", EDT: "eau de toilette", EDC: "cologne" };

function describe(brand: string, name: string, gender: string, notes: [string, string, string] | null): string {
  const m = name.match(/\s(EDP|EDT|EDC)$/);
  const base = m ? name.slice(0, -m[0].length) : name;
  const kind = (m && KIND[m[1]!]) || "fragrance";
  const who = gender === "Unisex" ? "unisex" : gender === "Men" ? "men's" : "women's";
  if (!notes) return `${base} is a ${who} ${kind} from ${brand}.`;
  const parts = [
    notes[0] && `opens with ${notes[0]}`,
    notes[1] && `has a heart of ${notes[1]}`,
    notes[2] && `settles on ${notes[2]}`,
  ].filter(Boolean) as string[];
  const body = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
  return `${base} by ${brand} is a ${who} ${kind} that ${body}.`;
}

export async function loadMartHouse(): Promise<Product[]> {
  try {
    // "no-cache" re-checks with the server each visit, so catalogue updates show at once.
    const res = await fetch(`${import.meta.env.BASE_URL}data/marthouse.json`, { cache: "no-cache" });
    if (!res.ok) return [];
    const rows = (await res.json()) as Row[];
    return rows.map(([id, brand, name, size, price, g, t, notes]) => {
      const gender = g === 2 ? "Men" : g === 1 ? "Unisex" : "Women";
      const n = notes || null;
      return {
        id,
        brand,
        name,
        size_ml: size,
        category: "Perfume",
        brand_type: t === 1 ? "Arabic" : "Designer",
        price_aed: price,
        sale_price_aed: null,
        // Product photo from the Mart House catalogue, resized to 480px.
        image_url: `${import.meta.env.BASE_URL}products/mh/${id}.webp`,
        gender,
        is_best_seller: false,
        is_new_arrival: false,
        is_trending: false,
        created_at: "2026-12-05T00:00:00.000Z",
        description: describe(brand, name, gender, n),
        notes: n,
      };
    });
  } catch {
    return [];
  }
}
