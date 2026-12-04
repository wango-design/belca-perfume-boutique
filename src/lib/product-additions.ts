import type { Product } from "./products";

/**
 * Products added in code rather than in the database (ids from 1001).
 * Prices are the lower of Al Hajis Perfumes and V Perfumes for the same 100ml bottle
 * (checked 4 Dec 2026). To manage these in /admin instead, add them to the database.
 */
type Addition = Pick<Product, "id" | "brand" | "name" | "size_ml" | "gender" | "price_aed"> & { description: string };

const ADDITIONS: Addition[] = [
  { id: 1001, brand: "Valentino", name: "Donna Born in Roma EDP", size_ml: 100, gender: "Women", price_aed: 515,
    description: "A women's designer scent from Valentino. Donna Born in Roma starts with black currant, pink pepper and bergamot, warms into jasmine and jasmine tea, and dries down to bourbon vanilla, cashmeran and guaiac wood." },
  { id: 1002, brand: "Valentino", name: "Uomo Born in Roma EDT", size_ml: 100, gender: "Men", price_aed: 349,
    description: "Uomo Born in Roma by Valentino is a men's designer fragrance. Expect mineral notes, salt and violet leaf at first, sage at the heart, and a lasting base of smoked vetiver and woods." },
  { id: 1003, brand: "Valentino", name: "Donna Born in Roma Intense EDP", size_ml: 100, gender: "Women", price_aed: 472,
    description: "Valentino Donna Born in Roma Intense is a deeper, warmer take on the original women's fragrance, built on jasmine and a rich base of bourbon vanilla." },
  { id: 1004, brand: "Valentino", name: "Uomo Born in Roma Intense EDP", size_ml: 100, gender: "Men", price_aed: 431,
    description: "Uomo Born in Roma Intense by Valentino is a men's designer perfume. Expect lavender at first, vanilla at the heart, and a lasting base of vetiver." },
  { id: 1005, brand: "Valentino", name: "Donna Born in Roma Coral Fantasy EDP", size_ml: 100, gender: "Women", price_aed: 462,
    description: "A women's designer scent from Valentino. Coral Fantasy starts with kiwi and Brazilian orange, warms into jasmine, ambrette and rose, and dries down to white musk and cedar." },
  { id: 1006, brand: "Valentino", name: "Donna Born in Roma Yellow Dream EDP", size_ml: 100, gender: "Women", price_aed: 425,
    description: "Valentino Donna Born in Roma Yellow Dream is a bright women's fragrance that opens with lemon. Its heart brings rose, and it settles on a base of white musk." },
  { id: 1007, brand: "Valentino", name: "Voce Viva EDP", size_ml: 100, gender: "Women", price_aed: 431,
    description: "Voce Viva by Valentino is a women's designer perfume. Expect bergamot and mandarin at first, orange blossom and gardenia at the heart, and a lasting base of vanilla, moss and woods." },
  { id: 1008, brand: "Valentino", name: "Valentino Donna EDP", size_ml: 100, gender: "Women", price_aed: 405,
    description: "A women's designer scent from Valentino. Valentino Donna starts with bergamot, warms into rose, iris and leather, and dries down to patchouli and vanilla." },
  { id: 1009, brand: "Valentino", name: "Valentino Uomo EDT", size_ml: 100, gender: "Men", price_aed: 276,
    description: "Valentino Uomo is a men's designer fragrance that opens with bergamot and myrtle. Its heart brings roasted coffee and gianduja, and it settles on a base of leather and cedar." },
  { id: 1010, brand: "Valentino", name: "Uomo Born in Roma Green Stravaganza EDT", size_ml: 100, gender: "Men", price_aed: 383,
    description: "Uomo Born in Roma Green Stravaganza by Valentino is a men's designer perfume. Expect Calabrian bergamot at first, coffee at the heart, and a lasting base of vetiver." },
];

export const ADDED_PRODUCTS: Product[] = ADDITIONS.map((a) => ({
  ...a,
  category: "Perfume",
  brand_type: "Designer",
  sale_price_aed: null,
  image_url: null,
  is_best_seller: false,
  is_new_arrival: true,
  is_trending: false,
  created_at: "2026-12-04T00:00:00Z",
}));
