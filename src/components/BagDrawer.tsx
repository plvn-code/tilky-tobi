"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { getRaw, img } from "@/lib/catalog";
import { money, things } from "@/lib/format";
import { pick, type Lang } from "@/lib/i18n";
import { C } from "@/content";
import { site } from "@/lib/site";
import { useLang } from "@/lib/lang";
import { SIZE_LABEL } from "@/lib/order";
import { useStore, type BagLine } from "@/lib/store";
import { IconClose, IconMinus, IconPlus } from "./Icons";

/** labels of a bag line in the current language (the bag stores ids only) */
export function lineText(l: BagLine, lang: Lang) {
  const p = getRaw(l.slug);
  const name = p ? pick(lang, p.name) : l.slug;
  const part = pick(lang, p?.parts.find((x) => x.id === l.part)?.name);
  const color = pick(lang, p?.colors.find((c) => c.id === l.color)?.name);
  const size = SIZE_LABEL[l.size] ? pick(lang, SIZE_LABEL[l.size]) : l.size;
  return { name, part, color, size, title: part || name };
}

export function BagLines() {
  const { bag, setQty, remove, closeBag } = useStore();
  const { lang, t, lp } = useLang();
  return (
    <ul className="lines">
      {bag.map((l) => {
        const x = lineText(l, lang);
        return (
          <li key={l.key} className="line">
            <Link href={lp(`/product/${l.slug}`)} className="line-img" onClick={closeBag}>
              <Image src={img(l.photo)} alt={x.name} fill sizes="96px" />
            </Link>
            <div className="line-body">
              <div className="line-top">
                <Link href={lp(`/product/${l.slug}`)} className="line-name" onClick={closeBag}>
                  {x.part ? `${x.part} · ${x.name}` : x.name}
                </Link>
                <button className="line-x" aria-label={`${t("Удалить", "Жою")} ${x.name}`} onClick={() => remove(l.key)}>
                  <IconClose />
                </button>
              </div>
              <p className="line-opt">{[x.color, x.size ? `${pick(lang, site.sizeWord).toLowerCase()} ${x.size}` : null].filter(Boolean).join(" · ")}</p>
              <div className="line-bottom">
                <div className="qty" role="group" aria-label={t("Количество", "Саны")}>
                  <button aria-label={t("Меньше", "Азайту")} onClick={() => setQty(l.key, l.qty - 1)}>
                    <IconMinus />
                  </button>
                  <span aria-live="polite">{l.qty}</span>
                  <button aria-label={t("Больше", "Көбейту")} onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= 9}>
                    <IconPlus />
                  </button>
                </div>
                <span className="line-price">{l.price === null ? t("цену уточним", "бағасын нақтылаймыз") : money(l.price * l.qty)}</span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function BagTotal() {
  const { count, total, unpriced } = useStore();
  const { lang, t } = useLang();
  return (
    <div className="sum">
      <div className="sum-row">
        <span>{things(count, lang)}</span>
        <span>{total > 0 ? money(total) : ""}</span>
      </div>
      <div className="sum-row is-total">
        <span>{t("Итого", "Барлығы")}</span>
        <strong>
          {total > 0 ? money(total) : ""}
          {unpriced && (total > 0 ? ` + ${t("уточним", "нақтылаймыз")}` : t("уточним", "нақтылаймыз"))}
        </strong>
      </div>
      <p className="muted small">{pick(lang, C.bag.note)}</p>
    </div>
  );
}

export function BagDrawer() {
  const { bag, bagOpen, closeBag, count } = useStore();
  const { lang, t, lp } = useLang();

  useEffect(() => {
    if (!bagOpen) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && closeBag();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [bagOpen, closeBag]);

  return (
    <div className={`drawer${bagOpen ? " is-open" : ""}`} aria-hidden={!bagOpen} inert={!bagOpen}>
      <button className="drawer-scrim" aria-label={t("Закрыть корзину", "Себетті жабу")} onClick={closeBag} tabIndex={-1} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-label={t("Корзина", "Себет")}>
        <div className="drawer-head">
          <p className="eyebrow">
            {t("Корзина", "Себет")}
            {count > 0 && ` · ${things(count, lang)}`}
          </p>
          <button className="ico" aria-label={t("Закрыть", "Жабу")} onClick={closeBag}>
            <IconClose />
          </button>
        </div>
        {bag.length === 0 ? (
          <div className="drawer-empty">
            <p className="h-s">{t("Корзина пуста", "Себет бос")}</p>
            <p className="muted">{pick(lang, C.bag.emptyText)}</p>
            {C.bag.emptyLinks.map((x, i) => (
              <Link key={x.href} href={lp(x.href)} className={`btn ${i ? "btn-line" : "btn-dark"}`} onClick={closeBag}>
                {pick(lang, x.label)}
              </Link>
            ))}
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <BagLines />
            </div>
            <div className="drawer-foot">
              <BagTotal />
              <Link href={lp("/checkout")} className="btn btn-dark btn-block" onClick={closeBag}>
                {t("Оформить заказ", "Тапсырыс беру")}
              </Link>
              <Link href={lp("/cart")} className="btn btn-line btn-block" onClick={closeBag}>
                {t("Открыть корзину", "Себетті ашу")}
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
