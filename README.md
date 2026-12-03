# Belca Perfume Boutique

Build a responsive e-commerce perfume shop called "Belca Perfumes" (UAE, prices in AED), using the layout below. Use my brand name only. Do not copy any other store's logo, text or images.

DATA
- Load products from the attached Belca Products.csv (473 rows).
- Columns: id, brand, name, size_ml, category (Perfume / Gift Set), brand_type (Arabic / Designer), price_aed (empty for now), image (empty for now).
- Store products in a Supabase table so I can edit them later.
- Make a simple password-protected /admin page where I can edit price, image upload, gender (Men / Women / Unisex), "on sale" price, and flags for Best Seller, New Arrival and Trending.
- When price is empty, show "Price on request" in place of the price.
- When image is empty, show a clean placeholder bottle with the brand initial.

LAYOUT (top to bottom)
1. Top utility bar (thin, dark): Help, Contact and WhatsApp links on the left; tagline "100% original perfumes in the UAE" in the centre; English/Arabic toggle and social icons (Instagram, TikTok, Facebook) on the right.
2. Header: logo centred; large search bar with live results; quick-search chips (Lattafa, Kayali, Armaf, Dior, Oud, Gift sets); Cart icon with a count on the right.
3. Main navigation: Shop by Brand (mega menu split into Designer and Arabic, from brand_type), Men, Women, Unisex, Best Sellers, Gift Sets, On Sale.
4. Category row: round image tiles for Sale, New Arrivals, Best Sellers, Men, Women, Unisex, Arabic, Designer, Gift Sets.
5. Hero: full-width banner slider with 2 to 3 slides ("Arabian perfumes", "Designer perfumes", "Gift sets"), each linking to its collection.
6. Sections, each a horizontal product carousel with "Shop all":
   - Trending Now
   - Shop by price: tiles for Under 100, 200, 300, 500 and 1000 AED
   - Best Sellers
   - New Arrivals
   - Arabian Favourites (brand_type = Arabic)
   - Gift Sets (category = Gift Set)
7. Shop by Brand: logo/name grid of the top brands, plus "All brands" (A to Z page).
8. FAQ accordion: Are your perfumes original? How long is delivery in the UAE? Can I return a perfume? How do I order on WhatsApp?
9. Contact block: phone, WhatsApp, email and address (leave clearly marked fields I can fill in).
10. Footer, 4 columns: Shop links; Customer care (Shipping, Returns, Privacy, Terms); Quick links; Newsletter signup. Then payment icons, social icons and copyright "© Belca Perfumes".

PRODUCT CARD
- Image, brand (small), name, "EDP | 100ml" style size line.
- Price in AED, or "Price on request". If a sale price is set, show a Sale badge, a % off badge and a struck-through old price.
- "Add to cart" button and "View details" link. No star ratings or fake reviews.

PAGES
- Collection page with filters (brand, Arabic/Designer, Men/Women/Unisex, size, price range, perfume/gift set) and sorting (price, name, newest).
- Product page: large image, brand, name, size, price, quantity, Add to cart, "Order on WhatsApp" button (pre-filled message with product name and size), related products from the same brand.
- Cart page with a WhatsApp checkout button that sends the full order list. Card payment can come later.

STYLE
Luxury but clean: white background, black text, one deep accent colour (dark plum), gold-tone thin dividers, an elegant serif for headings (Cormorant Garamond) with a clean sans for text (Manrope). Rounded product cards, lots of white space. Mobile first: hamburger menu, 2-column product grid on phones, sticky header with search. Floating WhatsApp button bottom-right on every page.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5566d1d4-d8bf-44a4-b9a9-92690ca11243).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
