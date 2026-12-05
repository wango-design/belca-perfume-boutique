import { useT } from "@/lib/i18n";
import { SITE, whatsappLink } from "@/lib/site-config";

export function ContactBlock() {
  const { t } = useT();
  const rows = [
    ["Phone", SITE.phone],
    ["WhatsApp", SITE.whatsappDisplay],
    ["Email", SITE.email],
    ["Address", SITE.address],
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-8 rounded-3xl bg-primary p-8 text-primary-foreground md:grid-cols-[1fr_2fr] md:p-12">
        <div>
          <h2 className="font-serif text-4xl">{t("getInTouch")}</h2>
          <p className="mt-3 text-sm opacity-80">Questions about a scent or an order? We're happy to help.</p>
          <a href={whatsappLink("Hello Belca Fragrances")} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-full bg-gold px-6 py-3 text-sm font-semibold text-foreground">Chat on WhatsApp</a>
        </div>
        <dl className="grid gap-6 sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k} className="border-t border-gold/50 pt-3">
              <dt className="text-xs uppercase tracking-[0.3em] text-gold">{k}</dt>
              <dd className={`mt-1 text-lg ${v!.startsWith("[") ? "italic opacity-60" : ""}`}>
                {k === "Phone" && !v!.startsWith("[") ? <a href={`tel:${v!.replace(/\s/g, "")}`} className="hover:underline">{v}</a>
                  : k === "Email" && !v!.startsWith("[") ? <a href={`mailto:${v}`} className="hover:underline">{v}</a>
                  : k === "WhatsApp" && SITE.whatsappNumber ? <a href={whatsappLink("Hello Belca Fragrances")} target="_blank" rel="noreferrer" className="hover:underline">{v}</a>
                  : v}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
