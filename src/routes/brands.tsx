import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { productsQuery } from "@/lib/products";

export const Route = createFileRoute("/brands")({
  head: () => ({
    meta: [
      { title: "All brands A to Z | Belca Fragrances" },
      { name: "description", content: "Every Arabic and designer perfume brand at Belca Fragrances, from A to Z." },
      { property: "og:title", content: "All brands A to Z | Belca Fragrances" },
      { property: "og:description", content: "Every perfume brand we carry, A to Z." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Brands,
});

function Brands() {
  const { data } = useSuspenseQuery(productsQuery);
  const groups = useMemo(() => {
    const counts = new Map<string, { n: number; type: string }>();
    for (const p of data) {
      const c = counts.get(p.brand);
      counts.set(p.brand, { n: (c?.n ?? 0) + 1, type: p.brand_type });
    }
    const byLetter = new Map<string, { brand: string; n: number; type: string }[]>();
    for (const [brand, v] of [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      const ch = brand.trim().charAt(0).toUpperCase();
      const key = /[A-Z]/.test(ch) ? ch : "#";
      const list = byLetter.get(key) ?? [];
      list.push({ brand, ...v });
      byLetter.set(key, list);
    }
    return [...byLetter.entries()];
  }, [data]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <nav className="mb-4 text-xs text-muted-foreground"><Link to="/" className="hover:text-primary">Home</Link> / Brands</nav>
      <h1 className="font-serif text-4xl sm:text-5xl">All brands A to Z</h1>
      <p className="mt-2 text-sm text-muted-foreground">{groups.reduce((s, [, l]) => s + l.length, 0)} brands</p>
      <div className="sticky top-32 z-10 -mx-4 mt-6 flex flex-wrap gap-1 border-y gold-rule bg-background/95 px-4 py-2 backdrop-blur">
        {groups.map(([l]) => (
          <a key={l} href={`#brand-${l}`} className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold hover:bg-plum-soft hover:text-primary">{l}</a>
        ))}
      </div>
      <div className="mt-8 space-y-10">
        {groups.map(([letter, list]) => (
          <section key={letter} id={`brand-${letter}`} className="scroll-mt-48">
            <h2 className="mb-4 font-serif text-3xl text-primary">{letter}</h2>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((b) => (
                <li key={b.brand}>
                  <Link to="/shop" search={{ brand: b.brand }} className="flex items-baseline justify-between gap-3 border-b py-2 hover:text-primary">
                    <span>{b.brand}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{b.type} · {b.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
