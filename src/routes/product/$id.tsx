import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Minus, Plus, RotateCcw, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { BottlePlaceholder } from "@/components/shop/BottlePlaceholder";
import { PriceBlock } from "@/components/shop/ProductCard";
import { ProductRow } from "@/components/shop/ProductRow";
import { WhatsAppIcon } from "@/components/shop/icons";
import { useCart } from "@/lib/cart";
import { useT } from "@/lib/i18n";
import { productImage } from "@/lib/product-images";
import { effectivePrice, formatAED, isOnSale, percentOff, productsQuery, sizeLine, type Product } from "@/lib/products";
import { whatsappLink } from "@/lib/site-config";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ context, params }) => {
    const list = await context.queryClient.ensureQueryData(productsQuery);
    const p = list.find((x) => x.id === Number(params.id));
    return { title: p ? `${p.brand} ${p.name}` : "Product", description: p?.description ?? null };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Product"} | Belca Fragrances` },
      { name: "description", content: loaderData?.description ?? `${loaderData?.title ?? "Perfume"}: 100% original, available in the UAE from Belca Fragrances.` },
      { property: "og:title", content: `${loaderData?.title ?? "Product"} | Belca Fragrances` },
      { property: "og:description", content: "100% original perfume, available in the UAE." },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(productsQuery);
  const { add } = useCart();
  const { t } = useT();
  const [qty, setQty] = useState(1);
  const p = data.find((x) => x.id === Number(id));
  const related = useMemo(
    () => (p ? data.filter((x) => x.brand === p.brand && x.id !== p.id).slice(0, 12) : []),
    [data, p],
  );

  if (!p) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl">We couldn't find that perfume</h1>
        <p className="mt-3 text-muted-foreground">It may have been removed or the link is wrong.</p>
        <Link to="/shop" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Browse all perfumes</Link>
      </div>
    );
  }

  const img = productImage(p);
  const price = effectivePrice(p);
  const line = sizeLine(p);
  const msg = `Hello Belca Fragrances, I would like to order:\n${qty} x ${p.brand} ${p.name}${p.size_ml ? ` (${p.size_ml}ml)` : ""}${price != null ? ` - ${formatAED(price)} each` : ""}`;

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <nav className="mb-6 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link> / <Link to="/shop" className="hover:text-primary">Shop</Link> /{" "}
          <Link to="/shop" search={{ brand: p.brand }} className="hover:text-primary">{p.brand}</Link>
        </nav>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_320px]">
          <div className="relative aspect-square overflow-hidden rounded-3xl border bg-white">
            {img ? <img src={img} alt={`${p.brand} ${p.name}`} className="h-full w-full object-contain p-6" /> : <BottlePlaceholder brand={p.brand} />}
            {isOnSale(p) && (
              <div className="absolute start-4 top-4 flex gap-1">
                <span className="rounded-full bg-sale px-3 py-1 text-xs font-semibold text-primary-foreground">{t("sale")}</span>
                <span className="rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">-{percentOff(p)}%</span>
              </div>
            )}
          </div>
          <div className="flex flex-col">
            <Link to="/shop" search={{ brand: p.brand }} className="text-xs font-semibold uppercase tracking-widest text-muted-foreground hover:text-primary">{p.brand}</Link>
            <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-5xl">{p.name}</h1>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {line && <span className="rounded-full bg-plum-soft px-3 py-1 font-medium text-primary">{line}</span>}
              <span className="rounded-full border px-3 py-1">{p.brand_type}</span>
              {p.gender && <span className="rounded-full border px-3 py-1">{p.gender}</span>}
            </div>
            <div className="mt-6 border-t gold-rule pt-6"><PriceBlock p={p} large /></div>
            {isOnSale(p) && <p className="mt-1 text-sm text-sale">You save {formatAED(p.price_aed! - p.sale_price_aed!)}</p>}
            {price == null && <p className="mt-2 text-sm text-muted-foreground">Message us on WhatsApp and we'll confirm the price and availability.</p>}

            <div className="mt-6 flex items-center gap-3">
              <span className="text-sm font-medium">Quantity</span>
              <div className="flex items-center rounded-full border">
                <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(99, q + 1))} className="flex h-11 w-11 items-center justify-center"><Plus className="h-4 w-4" /></button>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button size="lg" className="h-12 rounded-full" onClick={() => { add(p.id, qty); toast.success(`${p.name} added to cart`); }}>{t("addToCart")}</Button>
              <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 text-sm font-semibold text-whatsapp-foreground">
                <WhatsAppIcon className="h-5 w-5" /> {t("orderWhatsapp")}
              </a>
            </div>
          </div>
          <aside className="md:col-span-2 lg:col-span-1">
            <div className="flex gap-3 rounded-2xl bg-secondary p-4 text-sm">
              <Truck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Estimated delivery</p>
                <p className="text-muted-foreground">Usually 1 to 3 working days across the UAE</p>
              </div>
            </div>
            <div className="mt-3 flex gap-3 rounded-2xl bg-secondary p-4 text-sm">
              <RotateCcw className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Returns</p>
                <p className="text-muted-foreground">Unopened perfumes within 7 days</p>
              </div>
            </div>
            <ProductDetails p={p} />
          </aside>
        </div>
      </div>
      <ProductRow title={`More from ${p.brand}`} products={related} search={{ brand: p.brand }} />
    </>
  );
}

function concentration(name: string): string | null {
  const n = name.toLowerCase();
  if (/extrait/.test(n)) return "Extrait de Parfum";
  if (/parfum intense/.test(n)) return "Parfum Intense";
  if (/\bedp\b|eau de parfum/.test(n)) return "Eau de Parfum (EDP)";
  if (/\bedt\b|eau de toilette/.test(n)) return "Eau de Toilette (EDT)";
  if (/\bparfum\b/.test(n)) return "Parfum";
  return null;
}

/** Split "a, b and c" into ["A", "B", "C"]. */
function noteList(text: string): string[] {
  return text
    .split(/,\s*|\s+and\s+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1));
}

/** Notes, specifications, description and how to use, as collapsible sections beside the product. */
function ProductDetails({ p }: { p: Product }) {
  const groups = (p.notes ?? [])
    .map((n, i) => [["Top notes", "Middle notes", "Base notes"][i]!, noteList(n)] as const)
    .filter(([, list]) => list.length > 0);
  const info = [
    ["Brand", p.brand],
    ["For", p.gender],
    ["Type", p.brand_type === "Arabic" ? "Arabian perfume" : "Designer perfume"],
    ["Strength", concentration(p.name)],
    ["Size", p.size_ml ? `${p.size_ml} ml` : null],
    ["Authenticity", "100% original, sealed in the box"],
  ].filter(([, v]) => v) as [string, string][];
  return (
    <Accordion type="multiple" defaultValue={groups.length ? ["notes"] : ["about"]} className="mt-6">
      {groups.length > 0 && (
        <AccordionItem value="notes">
          <AccordionTrigger className="font-serif text-2xl">Notes</AccordionTrigger>
          <AccordionContent className="space-y-4">
            {groups.map(([label, list]) => (
              <div key={label}>
                <p className="font-semibold">{label}</p>
                <ul className="mt-2 list-disc space-y-1 ps-5 text-muted-foreground">
                  {list.map((n) => <li key={n}>{n}</li>)}
                </ul>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>
      )}
      <AccordionItem value="specs">
        <AccordionTrigger className="font-serif text-2xl">Specifications</AccordionTrigger>
        <AccordionContent>
          <table className="w-full text-sm">
            <tbody>
              {info.map(([k, v]) => (
                <tr key={k} className="border-b last:border-0">
                  <th scope="row" className="w-28 py-2 text-start font-medium text-muted-foreground">{k}</th>
                  <td className="py-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </AccordionContent>
      </AccordionItem>
      {p.description && (
        <AccordionItem value="about">
          <AccordionTrigger className="font-serif text-2xl">Description</AccordionTrigger>
          <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{p.description}</AccordionContent>
        </AccordionItem>
      )}
      <AccordionItem value="use">
        <AccordionTrigger className="font-serif text-2xl">How to use</AccordionTrigger>
        <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
          Spray from about 15 cm onto pulse points such as the neck, wrists and behind the ears. Let it dry rather than rubbing it in. For longer wear, apply after a shower on moisturised skin, and keep the bottle away from heat and sunlight.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
