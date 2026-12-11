import Image from "next/image";
import Link from "next/link";
import { C, HOME } from "@/content";
import { Hero } from "@/components/Hero";
import { Rail } from "@/components/Rail";
import { Reels } from "@/components/Reels";
import { ChatIcon } from "@/components/Contact";
import { IconInstagram } from "@/components/Icons";
import { categories, edImg, getProduct, img, inCat, newIn, toCard } from "@/lib/catalog";
import { langOf, lp, pick, tr } from "@/lib/i18n";
import { chatName, chatUrl, instagramUrl, site } from "@/lib/site";

/**
 * Lingerie store home — domino.ua layout (boxed hero, tiles, serif heads, trio, banners) with onebyone calm:
 * hero → categories → new in → bestsellers → reels on the body → Sexy rail → gift certificate → the store → Instagram.
 */
export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = langOf((await params).lang);
  const t = (ru: string, kz?: string, ua?: string) => tr(lang, ru, kz, ua);
  const P = (x: Parameters<typeof pick>[1]) => pick(lang, x);
  const L = (p: string) => lp(lang, p);
  const H = C.home;
  // hanger-only shots go to the end of the rail so it opens with photos on the body
  const last = (slug: string) => Number(HOME.freshLast.includes(slug));
  const fresh = newIn(lang)
    .map(toCard)
    .sort((a, b) => last(a.slug) - last(b.slug));
  const rail2 = H.rail2 ? inCat(H.rail2.cat, lang).map(toCard) : [];
  const cats = categories();
  const cat = (id: string) => cats.find((c) => c.id === id);
  const reels = HOME.reels.items
    .map((r) => {
      const p = getProduct(r.slug, lang);
      return p ? { src: `/video/${r.code}.mp4`, poster: p.photos[0], slug: p.slug, name: p.name } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <>
      <Hero />

      <section className="dm-tiles wrap" aria-label={P(H.cats.title)}>
        <div className="dm-big">
          {HOME.bigTiles.map((b) => {
            const c = cat(b.cat);
            return c ? (
              <Link key={b.cat} href={L(`/catalog?c=${b.cat}`)} className="dm-tile is-big" data-reveal>
                <Image src={edImg(b.img)} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" className="zoom-img" style={{ objectPosition: b.pos }} />
                <span className="dm-tile-name">
                  {P(c.name)}
                  <small>{P(c.lead)}</small>
                </span>
              </Link>
            ) : null;
          })}
        </div>
        <div className="dm-small is-4">
          {HOME.smallTiles.map((id, i) => {
            const c = cat(id);
            return c ? (
              <Link key={id} href={L(`/catalog?c=${id}`)} className="dm-tile" data-reveal style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
                <Image src={img(c.cover)} alt="" fill sizes="(max-width: 760px) 50vw, 25vw" className="zoom-img" />
                <span className="dm-tile-name">{P(c.name)}</span>
              </Link>
            ) : null;
          })}
        </div>
      </section>

      <section className="sec" aria-labelledby="new-h">
        <header className="dm-head wrap" data-reveal>
          <p className="dm-eyebrow">{P(H.fresh.eyebrow)}</p>
          <h2 id="new-h" className="dm-h">
            {P(H.fresh.title)}
          </h2>
          <Link href={L("/catalog?c=new")} className="lux-link">
            {P(H.fresh.link)}
          </Link>
        </header>
        <Rail cards={fresh} label={P(H.fresh.title)} />
      </section>

      <section className="sec sec-top0" aria-labelledby="hits-h">
        <header className="dm-head wrap" data-reveal>
          <h2 id="hits-h" className="dm-h">
            {t("Выбирают чаще всего", undefined, "Обирають найчастіше")}
          </h2>
        </header>
        <div className="dm-trio wrap">
          {HOME.trio.map((x, i) => (
            <Link key={x.slug} href={L(`/product/${x.slug}`)} className="dm-trio-item" data-reveal style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
              <span className="dm-trio-media">
                <Image src={img(x.img)} alt={P(x.title)} fill sizes="(max-width: 760px) 100vw, 33vw" className="zoom-img" />
              </span>
              <span className="dm-trio-title">{P(x.title)}</span>
              <span className="dm-trio-sub">{P(x.sub)}</span>
            </Link>
          ))}
        </div>
      </section>

      {reels.length > 0 && (
        <section className="sec sec-top0" aria-labelledby="reels-h">
          <header className="dm-head wrap" data-reveal>
            <h2 id="reels-h" className="dm-h">
              {P(HOME.reels.title)}
            </h2>
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="lux-link">
              {t("Больше в Instagram", undefined, "Більше в Instagram")}
            </a>
          </header>
          <Reels items={reels} />
        </section>
      )}

      {H.rail2 && rail2.length > 0 && (
        <section className="sec sec-top0" aria-labelledby="rail2-h">
          <header className="dm-head wrap" data-reveal>
            <h2 id="rail2-h" className="dm-h">
              {P(H.rail2.label)}
            </h2>
            <Link href={L(`/catalog?c=${H.rail2.cat}`)} className="lux-link">
              {t("Смотреть все", undefined, "Дивитися всі")}
            </Link>
          </header>
          <Rail cards={rail2} label={P(H.rail2.label)} />
        </section>
      )}

      <section className="sec sec-top0 dm-custom" aria-labelledby="gift-h">
        <header className="dm-head wrap" data-reveal>
          <h2 id="gift-h" className="dm-h">
            {P(HOME.gift.title)}
          </h2>
          <p className="dm-sub">{P(HOME.gift.sub)}</p>
        </header>
        <div className="wrap">
          <div className="dm-banner">
            <div className="dm-banner-media" aria-hidden>
              {HOME.gift.imgs.map((id) => (
                <span key={id}>
                  <Image src={edImg(id)} alt="" fill sizes="(max-width: 760px) 50vw, 25vw" className="zoom-img" />
                </span>
              ))}
            </div>
            <div className="dm-banner-copy" data-reveal>
              <p className="dm-banner-h">{P(HOME.gift.h)}</p>
              <p className="dm-banner-p">{P(HOME.gift.p)}</p>
              <Link href={L(HOME.gift.href)} className="btn btn-white">
                {P(HOME.gift.cta)}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" aria-labelledby="store-h">
        <div className="dm-factory">
          <Image src={edImg(HOME.store.img)} alt="" fill sizes="100vw" className="zoom-img" style={{ objectPosition: HOME.store.pos }} />
          <div className="dm-factory-copy" data-reveal>
            <h2 id="store-h" className="dm-factory-h">
              {P(HOME.store.h)}
            </h2>
            <p className="dm-factory-sub">{P(HOME.store.sub)}</p>
            {HOME.store.lines.map((l) => (
              <p key={l.ru} className="dm-factory-line">
                {P(l)}
              </p>
            ))}
            <div className="dm-factory-ctas">
              <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                {t("Как добраться", undefined, "Як дістатися")}
              </a>
              <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="btn btn-white">
                <ChatIcon /> {t(`Написать в ${chatName}`, undefined, `Написати в ${chatName}`)}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="ig-h">
        <header className="dm-head wrap" data-reveal>
          <h2 id="ig-h" className="dm-h dm-h-ig">
            <span>{t("Подписывайтесь на", undefined, "Підписуйтесь на")}</span>
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
              <IconInstagram /> {site.instagram}
            </a>
          </h2>
        </header>
        <div className="dm-insta wrap">
          {HOME.insta.map((id, i) => (
            <a key={id} href={instagramUrl} target="_blank" rel="noopener noreferrer" className="dm-insta-item" data-reveal style={{ "--d": `${i * 60}ms` } as React.CSSProperties} aria-label={`Instagram @${site.instagram}`}>
              <Image src={img(id)} alt="" fill sizes="(max-width: 760px) 50vw, 16vw" className="zoom-img" />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
