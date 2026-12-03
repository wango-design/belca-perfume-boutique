import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Lang = "en" | "ar";
const dict = {
  help: ["Help", "المساعدة"],
  contact: ["Contact", "اتصل بنا"],
  whatsapp: ["WhatsApp", "واتساب"],
  tagline: ["100% original perfumes in the UAE", "عطور أصلية 100٪ في الإمارات"],
  search: ["Search perfumes, brands…", "ابحث عن العطور والماركات…"],
  cart: ["Cart", "السلة"],
  shopByBrand: ["Shop by Brand", "تسوق حسب الماركة"],
  men: ["Men", "رجال"],
  women: ["Women", "نساء"],
  unisex: ["Unisex", "للجنسين"],
  bestSellers: ["Best Sellers", "الأكثر مبيعاً"],
  giftSets: ["Gift Sets", "أطقم الهدايا"],
  onSale: ["On Sale", "تخفيضات"],
  sale: ["Sale", "تخفيض"],
  newArrivals: ["New Arrivals", "وصل حديثاً"],
  arabic: ["Arabic", "عربي"],
  designer: ["Designer", "عالمي"],
  trending: ["Trending Now", "الأكثر رواجاً"],
  arabianFav: ["Arabian Favourites", "المفضلة العربية"],
  shopAll: ["Shop all", "تسوق الكل"],
  shopByPrice: ["Shop by price", "تسوق حسب السعر"],
  under: ["Under", "أقل من"],
  allBrands: ["All brands", "كل الماركات"],
  addToCart: ["Add to cart", "أضف إلى السلة"],
  viewDetails: ["View details", "عرض التفاصيل"],
  priceOnRequest: ["Price on request", "السعر عند الطلب"],
  faq: ["Frequently asked questions", "الأسئلة الشائعة"],
  getInTouch: ["Get in touch", "تواصل معنا"],
  orderWhatsapp: ["Order on WhatsApp", "اطلب عبر واتساب"],
} as const;
export type TKey = keyof typeof dict;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string }>({
  lang: "en",
  setLang: () => {},
  t: (k) => dict[k][0],
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("belca-lang");
    if (saved === "ar") setLang("ar");
  }, []);
  useEffect(() => {
    localStorage.setItem("belca-lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return (
    <Ctx.Provider value={{ lang, setLang, t: (k) => dict[k][lang === "ar" ? 1 : 0] }}>{children}</Ctx.Provider>
  );
}
export const useT = () => useContext(Ctx);
