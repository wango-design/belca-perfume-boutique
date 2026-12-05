import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { hasMatches, productsQuery } from "@/lib/products";
import { SITE, whatsappLink } from "@/lib/site-config";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./icons";

const PAY = ["Visa", "Mastercard", "Apple Pay", "Google Pay", "Cash on delivery"];

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const { data = [] } = useQuery(productsQuery);
  const show = (flag: string) => !data.length || hasMatches(data, { flag });
  return (
    <footer className="mt-16 border-t gold-rule bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="mb-4 font-serif text-xl">Shop</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/shop" search={{ gender: "Men" }} className="hover:text-primary">Men</Link></li>
            <li><Link to="/shop" search={{ gender: "Women" }} className="hover:text-primary">Women</Link></li>
            <li><Link to="/shop" search={{ gender: "Unisex" }} className="hover:text-primary">Unisex</Link></li>
            <li><Link to="/shop" search={{ type: "Arabic" }} className="hover:text-primary">Arabic perfumes</Link></li>
            <li><Link to="/shop" search={{ type: "Designer" }} className="hover:text-primary">Designer perfumes</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-serif text-xl">Customer care</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[["delivery", "Delivery & Returns"], ["privacy", "Privacy Policy"], ["terms", "Terms & Conditions"]].map(([k, l]) => (
              <li key={k}><Link to="/info/$page" params={{ page: k! }} className="hover:text-primary">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-serif text-xl">Quick links</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/brands" className="hover:text-primary">All brands</Link></li>
            {show("best") && <li><Link to="/shop" search={{ flag: "best" }} className="hover:text-primary">Best sellers</Link></li>}
            {show("new") && <li><Link to="/shop" search={{ flag: "new" }} className="hover:text-primary">New arrivals</Link></li>}
            {show("sale") && <li><Link to="/shop" search={{ flag: "sale" }} className="hover:text-primary">On sale</Link></li>}
            <li><Link to="/info/$page" params={{ page: "contact" }} className="hover:text-primary">Contact us</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-serif text-xl">Newsletter</h3>
          <p className="mb-3 text-sm text-muted-foreground">New arrivals and offers, straight to your inbox.</p>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) { toast.success("Thank you for subscribing"); setEmail(""); } }}>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Email for newsletter" className="h-10 min-w-0 flex-1 rounded-full border bg-background px-4 text-sm outline-hidden focus:ring-2 focus:ring-ring" />
            <Button type="submit" className="rounded-full">Join</Button>
          </form>
        </div>
      </div>
      <div className="border-t gold-rule">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-6 text-xs text-muted-foreground md:flex-row md:justify-between">
          <div className="flex flex-wrap justify-center gap-2">
            {PAY.map((p) => <span key={p} className="rounded border bg-background px-2 py-1 font-medium text-foreground">{p}</span>)}
          </div>
          <div className="flex gap-4 text-foreground">
            <a href={SITE.instagram} aria-label="Instagram"><InstagramIcon className="h-5 w-5" /></a>
            <a href={SITE.tiktok} aria-label="TikTok"><TikTokIcon className="h-5 w-5" /></a>
            <a href={SITE.facebook} aria-label="Facebook"><FacebookIcon className="h-5 w-5" /></a>
          </div>
          <p>© Belca Fragrances</p>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  return (
    <a href={whatsappLink("Hello Belca Fragrances, I have a question.")} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-5 end-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-whatsapp text-whatsapp-foreground shadow-xl transition-transform hover:scale-105">
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
