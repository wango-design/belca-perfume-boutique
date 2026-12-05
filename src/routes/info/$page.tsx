import { createFileRoute, Link } from "@tanstack/react-router";
import { ContactBlock } from "@/components/shop/ContactBlock";
import { SITE } from "@/lib/site-config";

type InfoPage = { title: string; intro: string; updated?: string; sections: { h: string; p: string; items?: string[] }[] };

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
  delivery: {
    title: "Delivery & Returns",
    intro: "How we deliver your order, how you pay online, and what happens if something is wrong with it.",
    updated: "5 December 2026",
    sections: [
      { h: "Delivery", p: `${SITE.name} delivers to addresses across the United Arab Emirates. Orders usually arrive within 1 to 3 working days, and same-day delivery may be possible in some areas. Any delivery charge for your area is confirmed with you on WhatsApp before we send your order, and we keep you updated there until it arrives. Please make sure the WhatsApp number you order from is correct.` },
      { h: "Payment", p: "You pay online by card. When we confirm your order, we send you a secure payment link, and your order is sent out once payment is received. Your card details are handled by the payment provider: we never see or store them, and we will never ask for your card number in a chat message." },
      { h: "Our returns policy", p: `${SITE.name} sells only authentic fragrances and follows UAE consumer protection law. Because perfume is a personal product, we do not accept returns or exchanges when the correct, undamaged item was delivered and you have changed your mind, do not like the scent, or ordered the wrong one.` },
      { h: "When you can return an item", p: "You can ask for a return, replacement or refund wherever UAE law gives you that right, including when:", items: [
        "the perfume is faulty or arrives damaged",
        "we delivered the wrong item",
        "the item is not as described on our website or as agreed with you",
        "the item is counterfeit or does not meet UAE requirements",
        "a delay in delivery means the item can no longer be used for the purpose you bought it for",
        "any other case where UAE law requires a return",
      ] },
      { h: "Opened perfumes", p: "An opened or used perfume cannot be returned just because you do not like how it smells. Opening or trying a perfume to find out whether it is faulty does not take away your legal rights." },
      { h: "How to ask for a return", p: "Message us on WhatsApp with your name, what you ordered, what is wrong, and photos if you can. Please contact us as soon as you notice the problem and keep the original box and packaging if possible." },
      { h: "Return delivery and refunds", p: "If the problem is our responsibility, we pay for the return delivery. Refunds, replacements and any time limits follow UAE consumer protection law, and when a refund is due we pay it without unreasonable delay." },
      { h: "Your legal rights", p: "Nothing in this policy limits the rights you have as a consumer under UAE law, including Federal Law No. 15 of 2020 on Consumer Protection, Cabinet Resolution No. 66 of 2023 and Federal Decree-Law No. 14 of 2023 on Modern Trade." },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: `${SITE.name} respects your privacy. This page explains what information we collect and how we use it.`,
    updated: "5 December 2026",
    sections: [
      { h: "What we collect", p: "We only collect what you give us:", items: [
        "your name, WhatsApp number and delivery address when you place an order",
        "your email address if you sign up for our newsletter",
        "the details of your orders and whether they have been paid",
      ] },
      { h: "Why we use it", p: "To confirm, deliver and support your orders, mostly by WhatsApp, and to send you news and offers only if you have asked to receive them." },
      { h: "Who we share it with", p: "We share only what is needed to deliver your order and take payment, with our delivery partner and any payment provider we use. We never sell your information." },
      { h: "Information kept on your device", p: "Your cart and language choice are saved in your own browser so they are still there when you come back." },
      { h: "Your choices", p: "You can ask us at any time to show, correct or delete the information we hold about you, or to stop sending you offers. Just message us." },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    intro: `These terms apply when you order from ${SITE.name}, based in the United Arab Emirates. By placing an order, you agree to them.`,
    updated: "5 December 2026",
    sections: [
      { h: "Orders", p: "Your order is accepted once we confirm it with you on WhatsApp. We may decline or cancel an order if a perfume is out of stock or a price was shown by mistake, and we refund in full anything you have already paid." },
      { h: "Prices and payment", p: "All prices are in UAE dirhams (AED). Some perfumes show “Price on request”; we give you the current price before you order. Payment is made online by card through the secure payment link we send when we confirm your order." },
      { h: "Products", p: "Product photos are for illustration, and packaging can change slightly from what is shown." },
      { h: "Delivery and returns", p: "Delivery and returns are covered on our Delivery & Returns page." },
      { h: "Liability and law", p: "We are responsible for the products we sell as set out in the laws of the United Arab Emirates, which govern these terms." },
    ],
  },
};

/** Old addresses that still work. */
const ALIASES: Record<string, string> = { shipping: "delivery", returns: "delivery" };

export const Route = createFileRoute("/info/$page")({
  head: ({ params }) => {
    const page = PAGES[ALIASES[params.page] ?? params.page];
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
  const { page: raw } = Route.useParams();
  const page = ALIASES[raw] ?? raw;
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
        {info.updated && <p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">Last updated {info.updated}</p>}
        {info.sections.length > 0 && (
          <div className="mt-10 space-y-8">
            {info.sections.map((s) => (
              <section key={s.h} className="border-t gold-rule pt-5">
                <h2 className="font-serif text-2xl">{s.h}</h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.p}</p>
                {s.items && (
                  <ul className="mt-2 list-disc space-y-1 ps-5 leading-relaxed text-muted-foreground">
                    {s.items.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                )}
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
