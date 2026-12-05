// Fill these in with Belca Fragrances' real details. Values in [brackets] are shown as "to be added".
export const SITE = {
  name: "Belca Fragrances",
  // WhatsApp number in international format, digits only (e.g. 9715XXXXXXXX). Leave empty until set.
  whatsappNumber: "971588260193",
  phone: "+971 58 826 0193",
  whatsappDisplay: "+971 58 826 0193",
  email: "info@belcafragrances.com",
  address: "[Shop address, Emirate, UAE]",
  instagram: "#",
  tiktok: "#",
  facebook: "#",
};

export function whatsappLink(message: string) {
  const text = encodeURIComponent(message);
  return SITE.whatsappNumber
    ? `https://wa.me/${SITE.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}
