import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { useT } from "@/lib/i18n";
import { brandsByType, filterProducts, hasMatches, productsQuery, sizeLine } from "@/lib/products";
import { toFilters } from "@/lib/shop-search";
import { SITE, whatsappLink } from "@/lib/site-config";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./icons";

const CHIPS = ["Lattafa", "Kayali", "Armaf", "Dior", "Oud"];

function Logo() {
  return (
    <Link to="/" className="flex flex-col items-center leading-none">
      <span className="font-serif text-3xl font-semibold tracking-[0.18em] text-primary sm:text-4xl">BELCA</span>
      <span className="mt-1 text-[10px] uppercase tracking-[0.5em] text-muted-foreground">Fragrances</span>
    </Link>
  );
}

function SearchBox({ onDone }: { onDone?: () => void }) {
  const { t } = useT();
  const navigate = useNavigate();
  const { data = [] } = useQuery(productsQuery);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(() => (q.trim().length > 1 ? filterProducts(data, { q }).slice(0, 6) : []), [q, data]);
  const go = (query: string) => {
    setOpen(false);
    onDone?.();
    navigate({ to: "/shop", search: { q: query } });
  };
  return (
    <div className="relative w-full">
      <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q.trim()); }} className="flex items-center rounded-full border bg-background px-4 focus-within:ring-2 focus-within:ring-ring">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={t("search")}
          aria-label="Search products"
          className="h-11 w-full min-w-0 bg-transparent px-3 text-sm outline-hidden"
        />
        {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")}><X className="h-4 w-4 text-muted-foreground" /></button>}
      </form>
      {open && results.length > 0 && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border bg-popover shadow-xl">
          {results.map((p) => (
            <Link key={p.id} to="/product/$id" params={{ id: String(p.id) }} onClick={() => { setOpen(false); onDone?.(); }} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-accent">
              <span className="min-w-0 truncate"><span className="text-muted-foreground">{p.brand} · </span>{p.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{sizeLine(p)}</span>
            </Link>
          ))}
          <button onMouseDown={() => go(q.trim())} className="w-full border-t px-4 py-2.5 text-start text-sm font-medium text-primary hover:bg-accent">See all results for “{q}”</button>
        </div>
      )}
    </div>
  );
}

function Chips({ onDone }: { onDone?: () => void }) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {CHIPS.map((c) => (
        <Link key={c} to="/shop" search={{ q: c }} onClick={onDone} className="shrink-0 rounded-full border px-3 py-1 text-xs hover:border-primary hover:text-primary">{c}</Link>
      ))}
    </div>
  );
}

function BrandColumns({ onPick }: { onPick?: () => void }) {
  const { t } = useT();
  const { data = [] } = useQuery(productsQuery);
  const groups = useMemo(() => brandsByType(data, 30), [data]);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {(["Designer", "Arabic"] as const).map((type) => (
        <div key={type}>
          <Link to="/shop" search={{ type }} onClick={onPick} className="mb-3 block font-serif text-2xl text-primary">{type === "Designer" ? t("designer") : t("arabic")}</Link>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm lg:grid-cols-3">
            {(groups[type] ?? []).map((b) => (
              <li key={b}><Link to="/shop" search={{ brand: b }} onClick={onPick} className="text-muted-foreground hover:text-primary">{b}</Link></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function useNavItems() {
  const { t } = useT();
  const { data = [] } = useQuery(productsQuery);
  const items = [
    { label: t("men"), search: { gender: "Men" } },
    { label: t("women"), search: { gender: "Women" } },
    { label: t("unisex"), search: { gender: "Unisex" } },
    { label: t("bestSellers"), search: { flag: "best" } },
    { label: t("arabic"), search: { type: "Arabic" } },
    { label: t("onSale"), search: { flag: "sale" } },
  ];
  // Hide links that would open an empty page (e.g. On Sale before any sale price is set).
  return data.length ? items.filter((n) => hasMatches(data, toFilters(n.search))) : items;
}

export function SiteHeader() {
  const { t, lang, setLang } = useT();
  const { count } = useCart();
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const nav = useNavItems();
  return (
    <>
      <div className="bg-foreground text-background">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 py-2 text-xs md:grid-cols-3">
          <div className="hidden gap-4 md:flex">
            <Link to="/info/$page" params={{ page: "help" }} className="hover:text-gold">{t("help")}</Link>
            <Link to="/info/$page" params={{ page: "contact" }} className="hover:text-gold">{t("contact")}</Link>
            <a href={whatsappLink("Hello Belca Fragrances")} target="_blank" rel="noreferrer" className="hover:text-gold">{t("whatsapp")}</a>
          </div>
          <p className="truncate tracking-wide md:text-center">{t("tagline")}</p>
          <div className="flex items-center justify-end gap-3">
            <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="rounded border border-background/30 px-2 py-0.5 hover:border-gold hover:text-gold" aria-label="Switch language">
              {lang === "en" ? "العربية" : "English"}
            </button>
            <a href={SITE.instagram} aria-label="Instagram" className="hidden hover:text-gold sm:block"><InstagramIcon className="h-4 w-4" /></a>
            <a href={SITE.tiktok} aria-label="TikTok" className="hidden hover:text-gold sm:block"><TikTokIcon className="h-4 w-4" /></a>
            <a href={SITE.facebook} aria-label="Facebook" className="hidden hover:text-gold sm:block"><FacebookIcon className="h-4 w-4" /></a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b gold-rule bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-3 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-3">
              <Sheet open={mobile} onOpenChange={setMobile}>
                <SheetTrigger asChild>
                  <button aria-label="Open menu" className="rounded-full p-2 hover:bg-accent lg:hidden"><Menu className="h-5 w-5" /></button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[88vw] overflow-y-auto sm:max-w-md">
                  <SheetTitle className="font-serif text-2xl">Menu</SheetTitle>
                  <nav className="mt-6 flex flex-col gap-1">
                    {nav.map((n) => (
                      <Link key={n.label} to="/shop" search={n.search} onClick={() => setMobile(false)} className="border-b py-3 text-base">{n.label}</Link>
                    ))}
                    <Link to="/brands" onClick={() => setMobile(false)} className="border-b py-3 text-base">{t("allBrands")}</Link>
                  </nav>
                  <div className="mt-6"><BrandColumns onPick={() => setMobile(false)} /></div>
                </SheetContent>
              </Sheet>
              <div className="hidden w-full max-w-sm lg:block"><SearchBox /></div>
            </div>
            <div className="justify-self-center"><Logo /></div>
            <div className="flex items-center justify-end">
              <Link to="/cart" aria-label={`${t("cart")} (${count})`} className="relative rounded-full p-2 hover:bg-accent">
                <ShoppingBag className="h-6 w-6" />
                {count > 0 && <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">{count}</span>}
              </Link>
            </div>
          </div>
          <div className="pb-3 lg:hidden"><SearchBox /></div>
          <div className="pb-3 lg:flex lg:justify-start"><Chips /></div>
        </div>
        <nav className="relative hidden border-t lg:block" onMouseLeave={() => setMega(false)}>
          <ul className="mx-auto flex max-w-7xl items-center justify-center gap-8 px-4 text-sm font-medium">
            <li>
              <button onMouseEnter={() => setMega(true)} onClick={() => setMega((m) => !m)} aria-expanded={mega} className="flex items-center gap-1 py-3 hover:text-primary">
                {t("shopByBrand")} <ChevronDown className="h-4 w-4" />
              </button>
            </li>
            {nav.map((n) => (
              <li key={n.label}><Link to="/shop" search={n.search} className="block py-3 hover:text-primary">{n.label}</Link></li>
            ))}
          </ul>
          {mega && (
            <div className="absolute inset-x-0 top-full z-50 max-h-[70vh] overflow-y-auto border-y gold-rule bg-background shadow-xl">
              <div className="mx-auto max-w-7xl px-4 py-8">
                <BrandColumns onPick={() => setMega(false)} />
                <Link to="/brands" onClick={() => setMega(false)} className="mt-6 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">{t("allBrands")} A–Z →</Link>
              </div>
            </div>
          )}
        </nav>
      </header>
    </>
  );
}
