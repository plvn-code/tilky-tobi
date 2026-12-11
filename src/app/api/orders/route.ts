import { NextResponse } from "next/server";
import { getRaw } from "@/lib/catalog";
import { money } from "@/lib/format";
import { langOf, pick, tr } from "@/lib/i18n";
import { site } from "@/lib/site";
import { tgConfigured, notifyManagers } from "@/lib/telegram";
import { CONTACT, DELIVERY, SIZE_LABEL } from "@/lib/order";

/**
 * Orders → the shop's Telegram (bot TELEGRAM_BOT_TOKEN → chat TELEGRAM_CHAT_ID).
 * Without the bot the order text is returned with `direct: true` and the customer sends it to
 * the brand's chat (site.chat — how they take orders today) — no order is lost silently.
 * Lines are matched by product slug; prices come from the catalogue, never from the client.
 */

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 6;
}

const str = (v: unknown, n = 120) => String(v ?? "").trim().slice(0, n);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many attempts · Слишком много попыток · Забагато спроб" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  if (str(body.website)) return NextResponse.json({ ok: true, id: "LM-0" }); // honeypot

  const c = (body.customer ?? {}) as Record<string, unknown>;
  const name = str(c.name, 80);
  const phone = str(c.phone, 24);
  const phoneDigits = phone.replace(/\D/g, "");
  const messenger = str(c.messenger, 60).replace(/^@/, "");
  const city = str(c.city, 80);
  const address = str(c.address, 200);
  const comment = str(c.comment, 600);
  const delivery = DELIVERY.find((d) => d.id === str(body.delivery));
  const lang = langOf(str(body.lang));
  const T = (ru: string, kz?: string, ua?: string) => tr(lang, ru, kz, ua);
  const contact = CONTACT.find((x) => x.id === str(body.contact)) ?? CONTACT[0];

  const raw = Array.isArray(body.lines) ? body.lines.slice(0, 30) : [];
  const lines = raw
    .map((l: Record<string, unknown>) => {
      const p = getRaw(str(l.slug, 80));
      if (!p) return null;
      const part = p.parts.find((x) => x.id === str(l.part, 40)) ?? null;
      const sizes = part ? part.sizes : p.sizes;
      const want = str(l.size, 20);
      const size = sizes.includes(want) || SIZE_LABEL[want] ? want : "";
      const color = p.colors.find((c) => c.id === str(l.color, 40)) ?? null;
      const qty = Math.min(9, Math.max(1, Math.floor(Number(l.qty)) || 1));
      const price = part ? part.price : p.price;
      return { p, part, size, sizes, color, qty, price };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const errors: string[] = [];
  if (name.length < 2) errors.push(T("имя", "аты"));
  if (phoneDigits.length < 10 || phoneDigits.length > 15) errors.push(T("телефон", "телефон"));
  if (!delivery || (!delivery.pickup && (city.length < 2 || address.length < 1))) errors.push(T("доставка", "жеткізу"));
  if (lines.length === 0) errors.push(T("товары", "тауарлар"));
  if (errors.length) return NextResponse.json({ ok: false, error: `${T("Проверьте", "Тексеріңіз")}: ${errors.join(", ")}` }, { status: 422 });

  const id = `${site.name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "SH"}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0);
  const unpriced = lines.some((l) => l.price === null);
  const where = delivery!.pickup ? "" : [city, address].filter(Boolean).join(", ");
  const sizeText = (sz: string) => (SIZE_LABEL[sz] ? pick(lang, SIZE_LABEL[sz]) : sz) || T("подобрать", "таңдау керек");

  // plain text — goes to Telegram (escaped) or is sent by the customer to the brand's WhatsApp
  const plain = [
    T(`Заказ ${id} с сайта ${site.name}`, `${site.name} сайтынан ${id} тапсырысы`, `Замовлення ${id} з сайту ${site.name}`),
    "",
    ...lines.map(
      (l) =>
        `• ${l.part ? `${pick(lang, l.part.name)} · ` : ""}${pick(lang, l.p.name)}${l.color ? `, ${pick(lang, l.color.name)}` : ""}${l.size || l.sizes.length ? `, ${pick(lang, site.sizeWord).toLowerCase()}: ${sizeText(l.size)}` : ""}, ${l.qty} ${T("шт", "дана")} — ${l.price === null ? T("цену уточнить", "бағасын нақтылау") : money(l.price * l.qty)}`,
    ),
    "",
    `${T("Итого", "Барлығы")}: ${count} ${T("шт", "дана")} · ${money(total)}${unpriced ? T(" + позиции с ценой на уточнение", " + бағасы нақтыланатын заттар") : ""}`,
    "",
    `${T("Имя", "Аты")}: ${name}`,
    `${T("Телефон", "Телефон")}: ${phone}`,
    messenger ? `${pick(lang, contact.label)}: ${messenger}` : `${T("Связь", "Байланыс")}: ${pick(lang, contact.label)}`,
    `${T("Получение", "Алу")}: ${pick(lang, delivery!.label)}${where ? ` — ${where}` : ""}`,
    comment ? `${T("Комментарий", "Түсініктеме")}: ${comment}` : null,
  ]
    .filter((x) => x !== null)
    .join("\n");

  if (!tgConfigured()) return NextResponse.json({ ok: true, direct: true, id, count, text: plain });

  const html = [`🛍 <b>${T("Новый заказ", "Жаңа тапсырыс", "Нове замовлення")} ${id}</b>`, "", esc(plain.split("\n").slice(2).join("\n")), "", T("Подтвердите наличие и размер.", "Бар-жоғы мен өлшемін растаңыз.", "Підтвердіть наявність і розмір.")].join("\n");
  const tgUser = contact.id === "telegram" && /^[A-Za-z0-9_]{4,32}$/.test(messenger) ? messenger : "";
  try {
    await notifyManagers(html, {
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(tgUser ? { reply_markup: { inline_keyboard: [[{ text: `✉️ @${tgUser}`, url: `https://t.me/${tgUser}` }]] } } : {}),
    });
  } catch (e) {
    console.error("[orders] telegram failed", e);
    return NextResponse.json({ ok: true, direct: true, id, count, text: plain });
  }
  return NextResponse.json({ ok: true, id, count });
}
