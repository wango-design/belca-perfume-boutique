import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { BottlePlaceholder } from "@/components/shop/BottlePlaceholder";
import { WhatsAppIcon } from "@/components/shop/icons";
import { useCart } from "@/lib/cart";
import { productImage } from "@/lib/product-images";
import { effectivePrice, formatAED, productsQuery, sizeLine } from "@/lib/products";
import { whatsappLink } from "@/lib/site-config";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart | Belca Fragrances" },
      { name: "description", content: "Review your perfumes and send your order to Belca Fragrances on WhatsApp." },
      { property: "og:title", content: "Your cart | Belca Fragrances" },
      { property: "og:description", content: "Review your perfumes and order on WhatsApp." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: CartPage,
});

function CartPage() {
  const { data } = useSuspenseQuery(productsQuery);
  const { items, setQty, remove, clear } = useCart();
  const lines = useMemo(
    () =>
      items
        .map((i) => ({ ...i, p: data.find((x) => x.id === i.id) }))
        .filter((l): l is typeof l & { p: NonNullable<typeof l.p> } => !!l.p),
    [items, data],
  );
  const priced = lines.filter((l) => effectivePrice(l.p) != null);
  const total = priced.reduce((s, l) => s + effectivePrice(l.p)! * l.qty, 0);
  const onRequest = lines.length - priced.length;

  const message = [
    "Hello Belca Fragrances, I would like to order:",
    ...lines.map((l) => {
      const price = effectivePrice(l.p);
      return `- ${l.qty} x ${l.p.brand} ${l.p.name}${l.p.size_ml ? ` (${l.p.size_ml}ml)` : ""}${price != null ? ` - ${formatAED(price * l.qty)}` : " - price on request"}`;
    }),
    priced.length ? `Total for priced items: ${formatAED(total)}` : "",
  ].filter(Boolean).join("\n");

  if (!lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl">Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground">Find a perfume you love and add it here.</p>
        <Link to="/shop" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between gap-4 border-b gold-rule pb-4">
        <h1 className="font-serif text-4xl sm:text-5xl">Your cart</h1>
        <button onClick={clear} className="text-sm text-muted-foreground underline-offset-4 hover:text-sale hover:underline">Empty cart</button>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <ul className="divide-y">
          {lines.map(({ p, qty }) => {
            const img = productImage(p);
            const price = effectivePrice(p);
            return (
              <li key={p.id} className="flex gap-4 py-5">
                <Link to="/product/$id" params={{ id: String(p.id) }} className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border bg-white sm:h-28 sm:w-28">
                  {img ? <img src={img} alt={`${p.brand} ${p.name}`} className="h-full w-full object-contain p-1" /> : <BottlePlaceholder brand={p.brand} />}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{p.brand}</p>
                  <Link to="/product/$id" params={{ id: String(p.id) }} className="font-serif text-xl leading-tight hover:text-primary">{p.name}</Link>
                  <p className="text-xs text-muted-foreground">{sizeLine(p)}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center rounded-full border">
                      <button aria-label={`Decrease quantity of ${p.name}`} onClick={() => setQty(p.id, qty - 1)} className="flex h-10 w-10 items-center justify-center"><Minus className="h-4 w-4" /></button>
                      <span className="w-8 text-center tabular-nums">{qty}</span>
                      <button aria-label={`Increase quantity of ${p.name}`} onClick={() => setQty(p.id, Math.min(99, qty + 1))} className="flex h-10 w-10 items-center justify-center"><Plus className="h-4 w-4" /></button>
                    </div>
                    <span className="whitespace-nowrap font-semibold">{price != null ? formatAED(price * qty) : <span className="text-sm font-medium text-muted-foreground">Price on request</span>}</span>
                    <button aria-label={`Remove ${p.name}`} onClick={() => remove(p.id)} className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-sale"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <aside className="h-fit rounded-3xl border bg-secondary p-6 lg:sticky lg:top-40">
          <h2 className="font-serif text-2xl">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Items</dt><dd className="tabular-nums">{lines.reduce((s, l) => s + l.qty, 0)}</dd></div>
            {onRequest > 0 && <div className="flex justify-between text-muted-foreground"><dt>Price on request</dt><dd>{onRequest} {onRequest === 1 ? "item" : "items"}</dd></div>}
            <div className="flex justify-between border-t gold-rule pt-3 text-base font-semibold"><dt>Total</dt><dd className="whitespace-nowrap">{formatAED(total)}{onRequest > 0 ? " +" : ""}</dd></div>
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">Delivery is confirmed with you on WhatsApp.</p>
          <a href={whatsappLink(message)} target="_blank" rel="noreferrer" className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 text-sm font-semibold text-whatsapp-foreground">
            <WhatsAppIcon className="h-5 w-5" /> Send order on WhatsApp
          </a>
          <p className="mt-3 text-xs text-muted-foreground">Card payment is coming soon.</p>
          <Link to="/shop" className="mt-4 block text-center text-sm text-primary underline-offset-4 hover:underline">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
