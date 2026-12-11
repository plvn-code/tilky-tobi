/**
 * Store facts — from Instagram @tilky_tobi_lingerie («Жіноча білизна • трусики • комплекти • бюстгальтери», «Магазин
 * нижнего белья»). Bio: «ТІЛЬКИ ТОБІ 🤍 Твоя білизна. Твоє тіло. Твої правила. 📍Сарни, вул. Широка, 39 · 📞 +380 663706266 ·
 * 📦 Відправка по Україні · 💌 Замовлення в Direct». Hours from the post of 2026-05-04: Пн–Пт 09:00–18:00, Сб 10:00–17:00,
 * Нд 10:00–15:00. Opened 2025-07-07 («Тільки тобі — 1 рік», 2026-07-07).
 */
export type Chat = "whatsapp" | "telegram" | "direct" | "viber";

export const site = {
  name: "Тільки Тобі",
  full: "Тільки Тобі — магазин жіночої білизни, Сарни",
  logoText: "TILKY TOBI",
  logo: "" as string,
  langs: ["ua"] as const,
  country: "UA" as "KZ" | "UA",
  currency: "₴",
  phone: "066 370 62 66" as string,
  phoneHref: "tel:+380663706266" as string,
  phone2: "" as string,
  chat: "direct" as Chat,
  whatsapp: "" as string,
  telegram: "" as string,
  instagram: "tilky_tobi_lingerie",
  city: { ru: "Сарни" },
  address: { ru: "Сарни, вул. Широка, 39" } as { ru: string; kz?: string },
  hours: { ru: "Пн–Пт 9:00–18:00 · Сб 10:00–17:00 · Нд 10:00–15:00" } as { ru: string; kz?: string },
  mapUrl: "https://www.google.com/maps/search/?api=1&query=%D0%A1%D0%B0%D1%80%D0%BD%D0%B8%2C+%D0%B2%D1%83%D0%BB.+%D0%A8%D0%B8%D1%80%D0%BE%D0%BA%D0%B0%2C+39" as string,
  measure: false,
  sizeHelp: true,
  sizeWord: { ru: "Розмір" } as { ru: string; kz?: string },
  facetWord: { ru: "Матеріал" } as { ru: string; kz?: string },
  unit: "item" as "thing" | "item",
  showSizeGuide: true,
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3098",
};

export const instagramUrl = `https://www.instagram.com/${site.instagram}/`;
export const directUrl = `https://ig.me/m/${site.instagram}`;
export const whatsappUrl = site.whatsapp ? `https://wa.me/${site.whatsapp}` : "";
export const telegramUrl = site.telegram ? `https://t.me/${site.telegram}` : "";
export const viberUrl = site.phoneHref ? `viber://chat?number=${encodeURIComponent(site.phoneHref.replace("tel:", ""))}` : "";

/** the main chat link; WhatsApp can carry a prefilled text, the others open the chat (the text is copied first) */
export const chatUrl = site.chat === "whatsapp" ? whatsappUrl : site.chat === "telegram" ? telegramUrl : site.chat === "viber" ? viberUrl : directUrl;
export const chatName = site.chat === "whatsapp" ? "WhatsApp" : site.chat === "telegram" ? "Telegram" : site.chat === "viber" ? "Viber" : "Direct";
export const chatPrefill = site.chat === "whatsapp";
export const chatLink = (text: string) => (chatPrefill ? `${whatsappUrl}?text=${encodeURIComponent(text)}` : chatUrl);
