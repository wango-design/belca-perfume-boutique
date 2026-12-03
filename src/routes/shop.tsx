import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ProductCard } from "@/components/shop/ProductCard";
import { filterProducts, productsQuery, type Product } from "@/lib/products";
import { toFilters, validateShopSearch, type ShopSearch } from "@/lib/shop-search";

export const Route = createFileRoute("/shop")({
  validateSearch: (raw: Record<string, unknown>): ShopSearch => validateShopSearch(raw),
  head: () => ({
    meta: [
      { title: "Shop perfumes | Belca Perfumes" },
      { name: "description", content: "Browse original Arabic and designer perfumes and gift sets in the UAE. Filter by brand, gender, size and price." },
      { property: "og:title", content: "Shop perfumes | Belca Perfumes" },
      { property: "og:description", content: "Original Arabic and designer perfumes and gift sets in the UAE." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Shop,
});

type Patch = { [K in keyof ShopSearch]?: string | undefined };

const PAGE = 48;
const SORTS = [
  ["", "Featured"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["name", "Name A to Z"],
  ["newest", "Newest"],
] as const;

function titleFor(s: ShopSearch) {
  if (s.q) return `Results for “${s.q}”`;
  if (s.brand) return s.brand;
  if (s.flag === "sale") return "On sale";
  if (s.flag === "best") return "Best sellers";
  if (s.flag === "new") return "New arrivals";
  if (s.flag === "trending") return "Trending now";
  if (s.category === "Gift Set") return "Gift sets";
  if (s.type === "Arabic") return "Arabian perfumes";
  if (s.type === "Designer") return "Designer perfumes";
  if (s.gender) return `${s.gender}'s perfumes`.replace("Unisex's", "Unisex");
  if (s.max) return `Perfumes under ${s.max} AED`;
  return "All perfumes";
}

const selectCls = "h-11 w-full rounded-xl border bg-background px-3 text-sm outline-hidden focus:ring-2 focus:ring-ring";
const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-widest text-muted-foreground";

function Filters({ all, search, set }: { all: Product[]; search: ShopSearch; set: (patch: Patch) => void }) {
  const brands = useMemo(() => [...new Set(all.map((p) => p.brand))].sort((a, b) => a.localeCompare(b)), [all]);
  const sizes = useMemo(
    () => [...new Set(all.map((p) => p.size_ml).filter((n): n is number => n != null))].sort((a, b) => a - b),
    [all],
  );
  const [min, setMin] = useState(search.min ?? "");
  const [max, setMax] = useState(search.max ?? "");
  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="f-brand" className={labelCls}>Brand</label>
        <select id="f-brand" className={selectCls} value={search.brand ?? ""} onChange={(e) => set({ brand: e.target.value || undefined })}>
          <option value="">All brands</option>
          {brands.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="f-type" className={labelCls}>Type</label>
        <select id="f-type" className={selectCls} value={search.type ?? ""} onChange={(e) => set({ type: e.target.value || undefined })}>
          <option value="">Arabic and designer</option>
          <option value="Arabic">Arabic</option>
          <option value="Designer">Designer</option>
        </select>
      </div>
      <div>
        <label htmlFor="f-gender" className={labelCls}>For</label>
        <select id="f-gender" className={selectCls} value={search.gender ?? ""} onChange={(e) => set({ gender: e.target.value || undefined })}>
          <option value="">Everyone</option>
          <option value="Men">Men</option>
          <option value="Women">Women</option>
          <option value="Unisex">Unisex</option>
        </select>
      </div>
      <div>
        <label htmlFor="f-cat" className={labelCls}>Product</label>
        <select id="f-cat" className={selectCls} value={search.category ?? ""} onChange={(e) => set({ category: e.target.value || undefined })}>
          <option value="">Perfumes and gift sets</option>
          <option value="Perfume">Perfumes</option>
          <option value="Gift Set">Gift sets</option>
        </select>
      </div>
      <div>
        <label htmlFor="f-size" className={labelCls}>Size</label>
        <select id="f-size" className={selectCls} value={search.size ?? ""} onChange={(e) => set({ size: e.target.value || undefined })}>
          <option value="">Any size</option>
          {sizes.map((s) => <option key={s} value={String(s)}>{s} ml</option>)}
        </select>
      </div>
      <form
        onSubmit={(e) => { e.preventDefault(); set({ min: min || undefined, max: max || undefined }); }}
        className="space-y-2"
      >
        <span className={labelCls}>Price (AED)</span>
        <div className="flex items-center gap-2">
          <input inputMode="numeric" aria-label="Minimum price" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value.replace(/[^\d]/g, ""))} className={selectCls} />
          <span className="text-muted-foreground">to</span>
          <input inputMode="numeric" aria-label="Maximum price" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value.replace(/[^\d]/g, ""))} className={selectCls} />
        </div>
        <button type="submit" className="h-10 w-full rounded-full border text-sm font-medium hover:border-primary hover:text-primary">Apply price</button>
        <p className="text-xs text-muted-foreground">Items without a price are hidden when a price range is set.</p>
      </form>
    </div>
  );
}

function Shop() {
  const { data } = useSuspenseQuery(productsQuery);
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState(false);

  const results = useMemo(() => filterProducts(data, toFilters(search)), [data, search]);
  const set = (patch: Patch) => {
    setShown(PAGE);
    navigate({
      search: (prev) => {
        const merged: Patch = { ...prev, ...patch };
        const next: ShopSearch = {};
        for (const k of Object.keys(merged) as (keyof ShopSearch)[]) {
          const v = merged[k];
          if (v) next[k] = v;
        }
        return next;
      },
    });
  };

  const active = (Object.entries(search) as [keyof ShopSearch, string][]).filter(([k, v]) => v && k !== "sort");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-4 text-xs text-muted-foreground"><Link to="/" className="hover:text-primary">Home</Link> / Shop</nav>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b gold-rule pb-4">
        <div>
          <h1 className="font-serif text-4xl sm:text-5xl">{titleFor(search)}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{results.length} {results.length === 1 ? "item" : "items"}</p>
        </div>
        <div className="flex items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button className="flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filters</button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[88vw] overflow-y-auto sm:max-w-sm">
              <SheetTitle className="mb-6 font-serif text-2xl">Filters</SheetTitle>
              <Filters all={data} search={search} set={set} />
            </SheetContent>
          </Sheet>
          <label htmlFor="sort" className="sr-only">Sort</label>
          <select id="sort" className="h-11 rounded-full border bg-background px-4 text-sm" value={search.sort ?? ""} onChange={(e) => set({ sort: e.target.value || undefined })}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      {active.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {active.map(([k, v]) => (
            <button key={k} onClick={() => set({ [k]: undefined })} className="flex items-center gap-1 rounded-full bg-plum-soft px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary hover:text-primary-foreground">
              {k === "q" ? `“${v}”` : k === "flag" ? ({ sale: "On sale", best: "Best sellers", new: "New arrivals", trending: "Trending" } as Record<string, string>)[v] ?? v : k === "size" ? `${v} ml` : k === "min" ? `From ${v} AED` : k === "max" ? `Up to ${v} AED` : v}
              <X className="h-3 w-3" />
            </button>
          ))}
          <Link to="/shop" search={{}} className="text-xs font-medium text-muted-foreground underline-offset-4 hover:underline">Clear all</Link>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block"><div className="sticky top-40"><Filters all={data} search={search} set={set} /></div></aside>
        <div>
          {results.length === 0 ? (
            <div className="rounded-3xl border border-dashed p-12 text-center">
              <p className="font-serif text-2xl">No perfumes match these filters</p>
              <p className="mt-2 text-sm text-muted-foreground">Try removing a filter, or search for another name or brand.</p>
              <Link to="/shop" search={{}} className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">See all perfumes</Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                {results.slice(0, shown).map((p) => <ProductCard key={p.id} p={p} />)}
              </div>
              {shown < results.length && (
                <div className="mt-10 text-center">
                  <p className="mb-3 text-sm text-muted-foreground">Showing {shown} of {results.length}</p>
                  <button onClick={() => setShown((n) => n + PAGE)} className="h-12 rounded-full border border-foreground px-8 text-sm font-semibold hover:bg-foreground hover:text-background">Show more</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
