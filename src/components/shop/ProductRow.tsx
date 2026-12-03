import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import type { Product } from "@/lib/products";
import { useT } from "@/lib/i18n";
import { ProductCard } from "./ProductCard";

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b gold-rule pb-3">
      <h2 className="font-serif text-3xl sm:text-4xl">{title}</h2>
      {action}
    </div>
  );
}

export function ProductRow({ title, products, search }: { title: string; products: Product[]; search: Record<string, string> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { t } = useT();
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <SectionHeading
        title={title}
        action={
          <div className="flex shrink-0 items-center gap-2">
            <button aria-label="Scroll left" onClick={() => scroll(-1)} className="hidden rounded-full border p-2 hover:bg-accent sm:block"><ChevronLeft className="h-4 w-4 rtl:rotate-180" /></button>
            <button aria-label="Scroll right" onClick={() => scroll(1)} className="hidden rounded-full border p-2 hover:bg-accent sm:block"><ChevronRight className="h-4 w-4 rtl:rotate-180" /></button>
            <Link to="/shop" search={search} className="text-sm font-medium text-primary underline-offset-4 hover:underline">{t("shopAll")} →</Link>
          </div>
        }
      />
      <div ref={ref} className="no-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
        {products.map((p) => (
          <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-[23%] xl:w-[19%]"><ProductCard p={p} /></div>
        ))}
      </div>
    </section>
  );
}
