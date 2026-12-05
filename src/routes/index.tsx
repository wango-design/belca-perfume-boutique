import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductRow, SectionHeading } from "@/components/shop/ProductRow";
import { hasMatches, pick, productsQuery, topBrands } from "@/lib/products";
import { toFilters } from "@/lib/shop-search";
import { useT } from "@/lib/i18n";
import { ContactBlock } from "@/components/shop/ContactBlock";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Belca Fragrances — Original Arabic & Designer Perfumes in the UAE" },
      { name: "description", content: "Shop 100% original Arabic and designer perfumes in the UAE. Prices in AED, order online or on WhatsApp." },
      { property: "og:title", content: "Belca Fragrances" },
      { property: "og:description", content: "100% original perfumes in the UAE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Home,
});

const SLIDES = [
  { eyebrow: "Collection", title: "Arabian perfumes", text: "Oud, amber and musk from the region's most loved houses.", search: { type: "Arabic" }, tone: "from-primary to-foreground", fg: "text-primary-foreground" },
  { eyebrow: "Collection", title: "Designer perfumes", text: "Signature scents from the world's iconic fashion houses.", search: { type: "Designer" }, tone: "from-plum-soft to-background", fg: "text-foreground" },
  { eyebrow: "Featured", title: "Kayali", text: "Sweet, cosy gourmand scents from the cult fragrance house.", search: { brand: "Kayali" }, tone: "from-foreground to-primary", fg: "text-primary-foreground" },
] as const;

function DecorBottles() {
  return (
    <svg viewBox="0 0 300 260" className="h-full w-auto opacity-90" aria-hidden="true">
      <g className="stroke-gold" fill="none" strokeWidth="1.5">
        <rect x="40" y="90" width="90" height="150" rx="18" />
        <rect x="70" y="60" width="30" height="30" rx="4" />
        <rect x="150" y="50" width="110" height="190" rx="24" />
        <rect x="185" y="18" width="40" height="32" rx="5" />
        <line x1="150" y1="150" x2="260" y2="150" />
        <circle cx="85" cy="165" r="22" />
      </g>
    </svg>
  );
}

function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((n) => (n + 1) % SLIDES.length), 6000);
    return () => clearInterval(id);
  }, [paused]);
  return (
    <section className="relative overflow-hidden" aria-roledescription="carousel" aria-label="Featured collections">
      {SLIDES.map((s, idx) => (
        <div key={s.title} className={`bg-linear-to-br ${s.tone} ${idx === i ? "block" : "hidden"}`} aria-hidden={idx !== i}>
          <div className="mx-auto grid min-h-[200px] max-w-7xl items-center gap-6 px-6 py-8 sm:min-h-[260px] md:grid-cols-[1fr_auto]">
            <div className={`max-w-xl ${s.fg}`}>
              <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">{s.eyebrow}</p>
              <h1 className="font-serif text-4xl leading-none sm:text-5xl">{s.title}</h1>
              <p className="mt-4 text-base opacity-80 sm:text-lg">{s.text}</p>
              <Link to="/shop" search={s.search} className="mt-6 inline-block rounded-full border border-gold bg-gold px-7 py-3 text-sm font-semibold text-foreground transition hover:bg-transparent hover:text-gold">
                Shop the collection
              </Link>
            </div>
            <div className="hidden h-44 md:block"><DecorBottles /></div>
          </div>
        </div>
      ))}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-background/80 px-3 py-1.5 backdrop-blur">
        <button aria-label="Previous slide" onClick={() => setI((i + SLIDES.length - 1) % SLIDES.length)}><ChevronLeft className="h-4 w-4" /></button>
        {SLIDES.map((s, idx) => (
          <button key={s.title} aria-label={`Show ${s.title}`} onClick={() => setI(idx)} className={`h-2 rounded-full transition-all ${idx === i ? "w-6 bg-primary" : "w-2 bg-muted-foreground/40"}`} />
        ))}
        <button aria-label="Next slide" onClick={() => setI((i + 1) % SLIDES.length)}><ChevronRight className="h-4 w-4" /></button>
        <button aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused((p) => !p)} className="ms-1">
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>
    </section>
  );
}

function CategoryTiles() {
  const { t } = useT();
  const { data } = useSuspenseQuery(productsQuery);
  const all = [
    { label: t("sale"), search: { flag: "sale" }, glyph: "%" },
    { label: t("newArrivals"), search: { flag: "new" }, glyph: "✦" },
    { label: t("bestSellers"), search: { flag: "best" }, glyph: "★" },
    { label: t("men"), search: { gender: "Men" }, glyph: "M" },
    { label: t("women"), search: { gender: "Women" }, glyph: "W" },
    { label: t("unisex"), search: { gender: "Unisex" }, glyph: "U" },
    { label: t("arabic"), search: { type: "Arabic" }, glyph: "ع" },
    { label: t("designer"), search: { type: "Designer" }, glyph: "D" },
  ];
  // Only show categories that have perfumes in them.
  const tiles = all.filter((c) => hasMatches(data, toFilters(c.search)));
  return (
    <section className="mx-auto max-w-7xl px-4 py-4">
      <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2 lg:justify-between">
        {tiles.map((c, idx) => (
          <Link key={c.label} to="/shop" search={c.search} className="group flex w-16 shrink-0 flex-col items-center gap-1.5 sm:w-20">
            <span className={`flex aspect-square w-full items-center justify-center rounded-full border-2 border-gold font-serif text-2xl transition-transform group-hover:scale-105 ${idx % 2 ? "bg-plum-soft text-primary" : "bg-primary text-gold"}`}>{c.glyph}</span>
            <span className="text-center text-xs font-medium">{c.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const FAQS = [
  { q: "Are your perfumes original?", a: "Yes. Every perfume we sell is 100% original, sourced from authorised distributors in the UAE." },
  { q: "How long is delivery in the UAE?", a: "Orders are usually delivered within 1–3 working days across the UAE. Same-day delivery may be available in some areas." },
  { q: "Can I return a perfume?", a: "We don’t take returns or exchanges if you change your mind. If a perfume is faulty, damaged, wrong or not as described, message us on WhatsApp and we will put it right. See our Delivery & Returns page." },
  { q: "How do I order on WhatsApp?", a: "Tap “Order on WhatsApp” on any product, or check out from your cart with WhatsApp. Your order list is sent to us and we confirm availability, price and delivery." },
];

function Home() {
  const { data } = useSuspenseQuery(productsQuery);
  const { t } = useT();
  const sections = useMemo(() => ({
    trending: pick(data, (p) => p.is_trending, (p) => p.price_aed != null),
    best: pick(data, (p) => p.is_best_seller, (p) => p.brand_type === "Designer"),
    arabic: data.filter((p) => p.brand_type === "Arabic").slice(0, 12),
    brands: topBrands(data, 12),
  }), [data]);
  const newest = useMemo(() => {
    const flagged = data.filter((p) => p.is_new_arrival);
    return (flagged.length ? flagged : [...data].sort((a, b) => b.id - a.id)).slice(0, 12);
  }, [data]);

  return (
    <>
      <CategoryTiles />
      <ProductRow title={t("trending")} products={sections.trending} search={hasMatches(data, { flag: "trending" }) ? { flag: "trending" } : {}} />
      <Hero />

      {data.some((p) => p.price_aed != null) && <section className="mx-auto max-w-7xl px-4 py-10">
        <SectionHeading title={t("shopByPrice")} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[100, 200, 300, 500, 1000].map((n) => (
            <Link key={n} to="/shop" search={{ max: String(n), sort: "price-asc" }} className="group rounded-2xl border bg-plum-soft p-6 text-center transition hover:border-primary hover:bg-primary hover:text-primary-foreground">
              <span className="block text-xs uppercase tracking-[0.3em] text-muted-foreground group-hover:text-gold">{t("under")}</span>
              <span className="mt-1 block font-serif text-4xl">{n}</span>
              <span className="text-xs">AED</span>
            </Link>
          ))}
        </div>
      </section>}

      <ProductRow title={t("bestSellers")} products={sections.best} search={hasMatches(data, { flag: "best" }) ? { flag: "best" } : { type: "Designer" }} />
      <ProductRow title={t("newArrivals")} products={newest} search={{ sort: "newest" }} />
      <ProductRow title={t("arabianFav")} products={sections.arabic} search={{ type: "Arabic" }} />

      <section className="mx-auto max-w-7xl px-4 py-10">
        <SectionHeading title={t("shopByBrand")} action={<Link to="/brands" className="text-sm font-medium text-primary hover:underline">{t("allBrands")} A–Z →</Link>} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {sections.brands.map((b) => (
            <Link key={b} to="/shop" search={{ brand: b }} className="flex h-24 items-center justify-center rounded-2xl border px-3 text-center font-serif text-xl transition hover:border-gold hover:text-primary">{b}</Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <SectionHeading title={t("faq")} />
        <Accordion type="single" collapsible>
          {FAQS.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-start text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <ContactBlock />
    </>
  );
}

