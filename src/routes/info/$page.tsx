import { createFileRoute, Link } from "@tanstack/react-router";
import { ContactBlock } from "@/components/shop/ContactBlock";
import { SITE } from "@/lib/site-config";

type InfoPage = { title: string; intro: string; sections: { h: string; p: string }[] };

// Store policies. Review and adjust these to match how Belca Fragrances actually works.
const PAGES: Record<string, InfoPage> = {
  help: {
    title: "Help centre",
    intro: "Quick answers about ordering, delivery and our perfumes.",
    sections: [
      { h: "How do I order?", p: "Add perfumes to your cart and tap “Send order on WhatsApp”, or use “Order on WhatsApp” on any product. We reply to confirm price, availability and delivery." },
      { h: "Some items say “Price on request”", p: "We are still adding prices to our catalogue. Send us a message and we will give you the current price straight away." },
      { h: "Are your perfumes original?", p: "Yes. Every perfume we sell is 100% original and arrives sealed in its box." },
      { h: "Still need help?", p: "Visit our contact page or message us on WhatsApp." },
    ],
  },
  contact: {
    title: "Contact us",
    intro: "Questions about a scent, a gift or an order? We're happy to help.",
    sections: [],
  },
  shipping: {
    title: "Shipping",
    intro: "We deliver across the United Arab Emirates.",
    sections: [
      { h: "Delivery times", p: "Orders are usually delivered within 1 to 3 working days across the UAE. Same-day delivery may be available in some areas." },
      { h: "Delivery charges", p: "We confirm the delivery charge for your area on WhatsApp before your order is dispatched." },
      { h: "Tracking your order", p: "Message us on WhatsApp with your name and we will update you on your delivery." },
    ],
  },
  returns: {
    title: "Returns",
    intro: "For hygiene reasons, perfumes can only be returned unopened.",
    sections: [
      { h: "What can be returned", p: "Unopened perfumes in their original sealed packaging can be returned within 7 days of delivery." },
      { h: "Damaged or wrong items", p: "If your order arrives damaged or is not what you ordered, contact us within 48 hours with a photo and we will make it right." },
      { h: "How to return", p: "Message us on WhatsApp with your order details and we will arrange the return." },
    ],
  },
  privacy: {
    title: "Privacy",
    intro: `How ${SITE.name} handles your information.`,
    sections: [
      { h: "What we collect", p: "Only what you send us to complete your order: your name, phone number and delivery address, and your email if you join our newsletter." },
      { h: "How we use it", p: "To process and deliver your order and, if you subscribe, to tell you about new arrivals and offers. We never sell your information." },
      { h: "Your cart", p: "Your cart and language choice are saved in your own browser so they are there when you come back." },
      { h: "Your choices", p: "Ask us at any time to see, change or delete the information we hold about you." },
    ],
  },
  terms: {
    title: "Terms",
    intro: `The terms for shopping with ${SITE.name}.`,
    sections: [
      { h: "Prices", p: "Prices are in UAE dirhams (AED). Prices and availability are confirmed when we reply to your order." },
      { h: "Orders", p: "An order is confirmed once we have agreed the price, availability and delivery with you." },
      { h: "Products", p: "Product photos are for illustration. Packaging can vary slightly from the photos." },
      { h: "Returns", p: "Returns follow our Returns policy." },
    ],
  },
};

export const Route = createFileRoute("/info/$page")({
  head: ({ params }) => {
    const page = PAGES[params.page];
    const title = `${page?.title ?? "Information"} | Belca Fragrances`;
    return {
      meta: [
        { title },
        { name: "description", content: page?.intro ?? "Information from Belca Fragrances." },
        { property: "og:title", content: title },
        { property: "og:description", content: page?.intro ?? "Information from Belca Fragrances." },
      ],
    };
  },
  component: Info,
});

function Info() {
  const { page } = Route.useParams();
  const info = PAGES[page];
  if (!info) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl">Page not found</h1>
        <Link to="/" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Go home</Link>
      </div>
    );
  }
  return (
    <>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <nav className="mb-4 text-xs text-muted-foreground"><Link to="/" className="hover:text-primary">Home</Link> / {info.title}</nav>
        <h1 className="font-serif text-4xl sm:text-5xl">{info.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{info.intro}</p>
        {info.sections.length > 0 && (
          <div className="mt-10 space-y-8">
            {info.sections.map((s) => (
              <section key={s.h} className="border-t gold-rule pt-5">
                <h2 className="font-serif text-2xl">{s.h}</h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.p}</p>
              </section>
            ))}
          </div>
        )}
        <div className="mt-10 flex flex-wrap gap-2 text-sm">
          {Object.entries(PAGES).filter(([k]) => k !== page).map(([k, v]) => (
            <Link key={k} to="/info/$page" params={{ page: k }} className="rounded-full border px-4 py-2 hover:border-primary hover:text-primary">{v.title}</Link>
          ))}
        </div>
      </div>
      {(page === "contact" || page === "help") && <ContactBlock />}
    </>
  );
}
