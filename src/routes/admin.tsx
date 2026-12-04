import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BottlePlaceholder } from "@/components/shop/BottlePlaceholder";
import { updateProduct, uploadProductImage, verifyAdmin } from "@/lib/admin.functions";
import { productImage } from "@/lib/product-images";
import { productsQuery, type Product } from "@/lib/products";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin | Belca Fragrances" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});

const KEY = "belca-admin-pw";
const PAGE = 30;
const inputCls = "h-10 w-full rounded-lg border bg-background px-3 text-sm outline-hidden focus:ring-2 focus:ring-ring";

function Admin() {
  const [password, setPassword] = useState<string | null>(null);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) setPassword(saved);
    } catch {}
  }, []);
  if (!password) return <Login onOk={(pw) => { setPassword(pw); try { sessionStorage.setItem(KEY, pw); } catch {} }} />;
  return <Editor password={password} onLogout={() => { setPassword(null); try { sessionStorage.removeItem(KEY); } catch {} }} />;
}

function Login({ onOk }: { onOk: (pw: string) => void }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="mx-auto max-w-sm px-4 py-24">
      <h1 className="font-serif text-4xl">Admin</h1>
      <p className="mt-2 text-sm text-muted-foreground">Enter your admin password to edit prices, photos and product details.</p>
      <form
        className="mt-8 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            const r = await verifyAdmin({ data: { password: pw } });
            if (r.ok) onOk(pw);
            else setError("That password is not right.");
          } catch {
            setError("Could not check the password. Try again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label htmlFor="admin-pw" className="block text-sm font-medium">Password</label>
        <input id="admin-pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className={inputCls} />
        {error && <p className="text-sm text-sale">{error}</p>}
        <Button type="submit" disabled={busy || !pw} className="h-11 w-full rounded-full">{busy ? "Checking…" : "Sign in"}</Button>
      </form>
    </div>
  );
}

function Editor({ password, onLogout }: { password: string; onLogout: () => void }) {
  const { data = [], isLoading } = useQuery(productsQuery);
  const [q, setQ] = useState("");
  const [only, setOnly] = useState<"all" | "noprice" | "noimage" | "nogender">("all");
  const [shown, setShown] = useState(PAGE);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data.filter((p) => {
      if (s && !`${p.id} ${p.brand} ${p.name}`.toLowerCase().includes(s)) return false;
      if (only === "noprice" && p.price_aed != null) return false;
      if (only === "noimage" && productImage(p)) return false;
      if (only === "nogender" && p.gender) return false;
      return true;
    });
  }, [data, q, only]);
  const missing = useMemo(() => ({
    price: data.filter((p) => p.price_aed == null).length,
    image: data.filter((p) => !productImage(p)).length,
    gender: data.filter((p) => !p.gender).length,
  }), [data]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b gold-rule pb-4">
        <div>
          <h1 className="font-serif text-4xl">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.length} products · {missing.price} without a price · {missing.image} without a photo · {missing.gender} without Men/Women/Unisex
          </p>
        </div>
        <button onClick={onLogout} className="text-sm text-muted-foreground underline-offset-4 hover:underline">Sign out</button>
      </div>
      <div className="sticky top-32 z-10 -mx-4 flex flex-wrap gap-3 bg-background/95 px-4 py-4 backdrop-blur">
        <input aria-label="Search products" placeholder="Search by name, brand or number" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} className={`${inputCls} max-w-sm flex-1`} />
        <select aria-label="Show" value={only} onChange={(e) => { setOnly(e.target.value as typeof only); setShown(PAGE); }} className={`${inputCls} w-auto`}>
          <option value="all">All products</option>
          <option value="noprice">Missing price</option>
          <option value="noimage">Missing photo</option>
          <option value="nogender">Missing Men/Women/Unisex</option>
        </select>
        <span className="self-center text-sm text-muted-foreground">{list.length} shown</span>
      </div>
      {isLoading ? (
        <p className="py-12 text-center text-muted-foreground">Loading products…</p>
      ) : (
        <>
          <ul className="space-y-3">
            {list.slice(0, shown).map((p) => <Row key={p.id} p={p} password={password} />)}
          </ul>
          {shown < list.length && (
            <div className="mt-8 text-center">
              <button onClick={() => setShown((n) => n + PAGE)} className="h-11 rounded-full border px-8 text-sm font-semibold hover:border-primary hover:text-primary">Show more ({list.length - shown} left)</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const num = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));

function Row({ p, password }: { p: Product; password: string }) {
  const qc = useQueryClient();
  const [price, setPrice] = useState(p.price_aed == null ? "" : String(p.price_aed));
  const [sale, setSale] = useState(p.sale_price_aed == null ? "" : String(p.sale_price_aed));
  const [gender, setGender] = useState(p.gender ?? "");
  const [best, setBest] = useState(p.is_best_seller);
  const [isNew, setIsNew] = useState(p.is_new_arrival);
  const [trend, setTrend] = useState(p.is_trending);
  const [busy, setBusy] = useState(false);
  const img = productImage(p);

  const save = async () => {
    setBusy(true);
    try {
      await updateProduct({
        data: {
          password,
          id: p.id,
          patch: {
            price_aed: num(price),
            sale_price_aed: num(sale),
            gender: gender === "Men" || gender === "Women" || gender === "Unisex" ? gender : null,
            is_best_seller: best,
            is_new_arrival: isNew,
            is_trending: trend,
            image_url: p.image_url,
          },
        },
      });
      await qc.invalidateQueries({ queryKey: productsQuery.queryKey });
      toast.success(`Saved ${p.name}`);
    } catch {
      toast.error("Could not save. Check your password and try again.");
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File) => {
    if (file.size > 8_000_000) { toast.error("Please use a photo under 8 MB."); return; }
    setBusy(true);
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      await uploadProductImage({ data: { password, id: p.id, fileName: file.name, contentType: file.type || "image/jpeg", base64: btoa(bin) } });
      await qc.invalidateQueries({ queryKey: productsQuery.queryKey });
      toast.success("Photo uploaded");
    } catch {
      toast.error("Upload failed. Try a smaller JPG or PNG.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-[88px_1fr]">
      <label className="relative block h-22 w-22 cursor-pointer overflow-hidden rounded-xl border bg-white" title="Change photo">
        {img ? <img src={img} alt="" className="h-full w-full object-contain" /> : <BottlePlaceholder brand={p.brand} />}
        <span className="absolute inset-x-0 bottom-0 bg-foreground/70 py-0.5 text-center text-[10px] text-background">Change</span>
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} />
      </label>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">#{p.id} · {p.brand} · {p.category} · {p.brand_type}{p.size_ml ? ` · ${p.size_ml}ml` : ""}</p>
        <p className="font-serif text-lg leading-tight">{p.name}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <label className="text-xs font-medium">Price (AED)
            <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))} placeholder="On request" className={`${inputCls} mt-1`} />
          </label>
          <label className="text-xs font-medium">Sale price (AED)
            <input inputMode="decimal" value={sale} onChange={(e) => setSale(e.target.value.replace(/[^\d.]/g, ""))} placeholder="None" className={`${inputCls} mt-1`} />
          </label>
          <label className="text-xs font-medium">For
            <select value={gender} onChange={(e) => setGender(e.target.value)} className={`${inputCls} mt-1`}>
              <option value="">Not set</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Unisex">Unisex</option>
            </select>
          </label>
          <div className="col-span-2 flex items-end sm:col-span-1">
            <Button onClick={save} disabled={busy} className="h-10 w-full rounded-full sm:w-24">{busy ? "Saving…" : "Save"}</Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          {([["Best seller", best, setBest], ["New arrival", isNew, setIsNew], ["Trending", trend, setTrend]] as const).map(([l, v, s]) => (
            <label key={l} className="flex items-center gap-2"><input type="checkbox" checked={v} onChange={(e) => s(e.target.checked)} className="h-4 w-4 accent-primary" /> {l}</label>
          ))}
        </div>
      </div>
    </li>
  );
}
