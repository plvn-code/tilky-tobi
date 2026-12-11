"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { img } from "@/lib/catalog";
import { money, things } from "@/lib/format";
import { useLang } from "@/lib/lang";
import { CONTACT, DELIVERY } from "@/lib/order";
import { chatLink, chatName, chatPrefill, chatUrl, site } from "@/lib/site";
import { C } from "@/content";
import { ChatIcon } from "@/components/Contact";
import { useStore, type PlacedOrder } from "@/lib/store";
import { lineText } from "@/components/BagDrawer";
import { IconCheck, IconCopy, IconPhone } from "@/components/Icons";

export function CheckoutForm() {
  const { bag, count, total, unpriced, ready, contact, saveContact, clearBag, setLastOrder } = useStore();
  const { lang, t, lp, pick } = useLang();
  const [f, setF] = useState({ name: "", phone: C.checkout.phonePrefix, messenger: "", city: "", address: "", comment: "", website: "" });
  const [delivery, setDelivery] = useState(DELIVERY[0].id);
  const [via, setVia] = useState(CONTACT[0].id);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<(PlacedOrder & { text?: string }) | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (contact) setF((v) => ({ ...v, ...contact }));
  }, [contact]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((v) => ({ ...v, [k]: e.target.value }));
  const d = DELIVERY.find((x) => x.id === delivery)!;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          customer: { name: f.name, phone: f.phone, messenger: f.messenger, city: d.pickup ? pick(site.city) : f.city, address: d.pickup ? "" : f.address, comment: f.comment },
          delivery,
          contact: via,
          website: f.website,
          lines: bag.map((l) => ({ slug: l.slug, part: l.part, size: l.size, color: l.color, qty: l.qty })),
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; id?: string; count?: number; error?: string; direct?: boolean; text?: string } | null;
      if (!res.ok || !data?.ok || !data.id) throw new Error(data?.error || t("Не удалось отправить заказ. Попробуйте ещё раз.", "Тапсырыс жіберілмеді. Қайталап көріңіз."));
      const order = { id: data.id, date: new Date().toISOString(), count: data.count ?? count };
      saveContact({ name: f.name, phone: f.phone, messenger: f.messenger, city: f.city, address: f.address });
      setLastOrder(order);
      clearBag();
      setDone({ ...order, text: data.direct ? data.text : undefined });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Ошибка сети", "Желі қатесі"));
    } finally {
      setSending(false);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (done) {
    return (
      <div className="thanks wrap">
        <span className="thanks-ico">
          <IconCheck />
        </span>
        <p className="eyebrow">
          {t("Заказ", "Тапсырыс")} {done.id}
        </p>
        <h1 className="h-xl">{done.text ? t("Почти готово", "Дайын дерлік") : t("Спасибо!", "Рақмет!")}</h1>
        {done.text ? (
          <>
            <p className="thanks-text">
              {pick(C.checkout.direct)}
            </p>
            <pre className="thanks-order">{done.text}</pre>
            <div className="thanks-ctas">
              <a href={chatLink(done.text)} target="_blank" rel="noopener noreferrer" className="btn btn-dark" onClick={() => !chatPrefill && copy(done.text!)}>
                <ChatIcon /> {t(`Отправить в ${chatName}`, `${chatName}-қа жіберу`, `Надіслати в ${chatName}`)}
              </a>
              <button className="btn btn-line" onClick={() => copy(done.text!)}>
                {copied ? <IconCheck /> : <IconCopy />} {copied ? t("Скопировано", "Көшірілді") : t("Скопировать", "Көшіру")}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="thanks-text">{t("Мы получили ваш заказ и скоро напишем — подтвердим наличие и размер.", "Тапсырысыңызды алдық, жақында жазамыз — бар-жоғы мен өлшемді растаймыз.")}</p>
            <div className="thanks-ctas">
              <Link href={lp("/catalog")} className="btn btn-dark">
                {t("Продолжить покупки", "Сатып алуды жалғастыру")}
              </Link>
              <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                <ChatIcon /> {chatName}
              </a>
            </div>
          </>
        )}
        <ul className="thanks-steps">
          {C.checkout.steps.map((x) => (
            <li key={x.ru}>{pick(x)}</li>
          ))}
        </ul>
      </div>
    );
  }

  if (ready && bag.length === 0) {
    return (
      <div className="empty wrap">
        <p className="h-s">{t("Корзина пуста", "Себет бос")}</p>
        <p className="muted">{t("Добавьте вещи, чтобы оформить заказ.", "Тапсырыс беру үшін заттарды қосыңыз.")}</p>
        <Link href={lp("/catalog")} className="btn btn-dark">
          {t("В каталог", "Каталогқа")}
        </Link>
      </div>
    );
  }

  return (
    <form className="co wrap" onSubmit={submit}>
      <div className="co-main">
        <header className="co-head">
          <p className="eyebrow">{t("Оформление", "Рәсімдеу")}</p>
          <h1 className="h-xl">{t("Заказ", "Тапсырыс")}</h1>
        </header>

        <fieldset className="co-block">
          <legend>{t("Контакты", "Байланыс")}</legend>
          <label className="field">
            <span>{t("Имя", "Аты")}</span>
            <input required minLength={2} autoComplete="name" value={f.name} onChange={set("name")} placeholder={pick(C.checkout.namePh)} />
          </label>
          <label className="field">
            <span>{t("Телефон", "Телефон")}</span>
            <input required type="tel" inputMode="tel" autoComplete="tel" pattern="[\d\s\+\(\)\-]{9,20}" value={f.phone} onChange={set("phone")} />
          </label>
          <div className="field">
            <span>{t("Как с вами связаться", "Сізбен қалай байланысуға болады")}</span>
            <div className="seg" role="radiogroup" aria-label={t("Способ связи", "Байланыс тәсілі")}>
              {CONTACT.map((c) => (
                <button type="button" key={c.id} role="radio" aria-checked={via === c.id} className={via === c.id ? "is-on" : ""} onClick={() => setVia(c.id)}>
                  {pick(c.label)}
                </button>
              ))}
            </div>
          </div>
          {(via === "telegram" || via === "instagram") && (
            <label className="field">
              <span>{via === "instagram" ? t("Ваш ник в Instagram", "Instagram-дағы атыңыз") : t("Ник или номер в Telegram", "Telegram-дағы атыңыз не нөміріңіз")}</span>
              <input autoComplete="off" value={f.messenger} onChange={set("messenger")} placeholder="@username" />
            </label>
          )}
        </fieldset>

        <fieldset className="co-block">
          <legend>{t("Получение", "Алу тәсілі")}</legend>
          <div className="seg seg-col" role="radiogroup" aria-label={t("Способ получения", "Алу тәсілі")}>
            {DELIVERY.map((x) => (
              <button type="button" key={x.id} role="radio" aria-checked={delivery === x.id} className={delivery === x.id ? "is-on" : ""} onClick={() => setDelivery(x.id)}>
                {pick(x.label)}
              </button>
            ))}
          </div>
          <p className="muted small">
            {d.pickup
              ? pick(C.checkout.pickupNote)
              : pick(C.checkout.shipNote)}
          </p>
          {!d.pickup && (
            <>
              <label className="field">
                <span>{t("Город", "Қала")}</span>
                <input required minLength={2} autoComplete="address-level2" value={f.city} onChange={set("city")} placeholder={pick(C.checkout.cityPh)} />
              </label>
              <label className="field">
                <span>{pick(d.hint)}</span>
                <input required value={f.address} onChange={set("address")} placeholder={pick(d.place)} />
              </label>
            </>
          )}
        </fieldset>

        <fieldset className="co-block">
          <legend>{t("Комментарий", "Түсініктеме")}</legend>
          <label className="field">
            <span>{pick(C.checkout.commentHint)}</span>
            <textarea rows={3} value={f.comment} onChange={set("comment")} placeholder={pick(C.checkout.commentPh)} maxLength={600} />
          </label>
          <label className="hp" aria-hidden>
            Website
            <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} />
          </label>
        </fieldset>
      </div>

      <aside className="co-side">
        <div className="co-sum">
          <p className="eyebrow">
            {t("Ваш заказ", "Сіздің тапсырысыңыз")} · {things(count, lang)}
          </p>
          <ul className="co-lines">
            {bag.map((l) => {
              const x = lineText(l, lang);
              return (
                <li key={l.key}>
                  <div className="co-img">
                    <Image src={img(l.photo)} alt="" fill sizes="64px" />
                    {l.qty > 1 && <i>{l.qty}</i>}
                  </div>
                  <div>
                    <p className="co-name">{x.part ? `${x.part} · ${x.name}` : x.name}</p>
                    <p className="muted small">{[x.color, x.size].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span>{l.price === null ? "—" : money(l.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <div className="sum-row">
            <span>{t("Получение", "Алу")}</span>
            <span>{pick(d.label)}</span>
          </div>
          <div className="sum-row is-total">
            <span>{t("Итого", "Барлығы")}</span>
            <strong>
              {total > 0 ? money(total) : ""}
              {unpriced && (total > 0 ? ` + ${t("уточним", "нақтылаймыз")}` : t("уточним", "нақтылаймыз"))}
            </strong>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn-dark btn-block" disabled={sending || !ready}>
            {sending ? t("Отправляем…", "Жіберілуде…") : t("Подтвердить заказ", "Тапсырысты растау")}
          </button>
          <p className="muted small">
            {pick(C.checkout.payNote)}
          </p>
          {site.phone && (
            <a href={site.phoneHref} className="co-call">
              <IconPhone /> {site.phone}
            </a>
          )}
        </div>
      </aside>
    </form>
  );
}
