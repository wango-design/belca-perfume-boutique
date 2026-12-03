import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { useT } from "@/lib/i18n";
import { effectivePrice, formatAED, isOnSale, percentOff, sizeLine, type Product } from "@/lib/products";
import { productImage } from "@/lib/product-images";
import { BottlePlaceholder } from "./BottlePlaceholder";

export function PriceBlock({ p, large = false }: { p: Product; large?: boolean }) {
  const { t } = useT();
  const price = effectivePrice(p);
  if (price == null) return <p className={`${large ? "text-lg" : "text-sm"} font-medium text-muted-foreground`}>{t("priceOnRequest")}</p>;
  return (
    <p className="flex flex-wrap items-baseline gap-2">
      <span className={`${large ? "text-2xl" : "text-base"} font-semibold ${isOnSale(p) ? "text-sale" : "text-foreground"}`}>{formatAED(price)}</span>
      {isOnSale(p) && <s className="text-sm text-muted-foreground">{formatAED(p.price_aed!)}</s>}
    </p>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const { t } = useT();
  const sale = isOnSale(p);
  const img = productImage(p);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg">
      <Link to="/product/$id" params={{ id: String(p.id) }} className="relative block aspect-square overflow-hidden">
        {img ? (
          <img src={img} alt={`${p.brand} ${p.name}`} loading="lazy" className="h-full w-full bg-white object-contain p-2 transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <BottlePlaceholder brand={p.brand} />
        )}
        {sale && (
          <div className="absolute start-2 top-2 flex gap-1">
            <span className="rounded-full bg-sale px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">{t("sale")}</span>
            <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-semibold text-background">-{percentOff(p)}%</span>
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{p.brand}</p>
        <h3 className="line-clamp-2 font-serif text-lg leading-tight">{p.name}</h3>
        <p className="text-xs text-muted-foreground">{sizeLine(p) || p.category}</p>
        <div className="mt-auto pt-2"><PriceBlock p={p} /></div>
        <Button size="sm" className="mt-2 w-full rounded-full" onClick={() => { add(p.id); toast.success(`${p.name} added to cart`); }}>
          {t("addToCart")}
        </Button>
        <Link to="/product/$id" params={{ id: String(p.id) }} className="text-center text-xs text-primary underline-offset-4 hover:underline">
          {t("viewDetails")}
        </Link>
      </div>
    </article>
  );
}
