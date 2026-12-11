# «Тільки Тобі» / TILKY TOBI — магазин жіночої білизни, Сарни (Instagram @tilky_tobi_lingerie)

- Client: lingerie store «Тільки Тобі», Сарни, вул. Широка, 39, тел. 066 370 62 66, orders in Direct, shipping by Нова Пошта.
  Hours Пн–Пт 9–18, Сб 10–17, Нд 10–15. Opened 2025-07-07. Bras from cup A to E (lots of E), sets, panties, Sexy, pyjamas,
  tops; brands named in captions: Balaloum, Dcmr by Balaloum, BERRAK. Gift certificates + gift sets.
- Brief 2026-12-11: premium, expensive, **white**, examples **onebyone.ua + domino.ua**, **mobile first**.
- Ukrainian only, port **3098**, Chrome. Built by copying ~/Desktop/ensoleille (domino shop) + the white/ivory style layer,
  footer, Reels and brand.py from ~/Desktop/ptashky → **do not run `_ig/sync.sh`**.
- Catalogue: `scripts/catalog.py` — 57 models / 6 cats (sets 24, bras 6, panties 8, sexy 10, home 5, tops 4) from posts
  July–Dec 2026; posts of the same model are merged. Captions give no names → descriptive names. New = posted ≥ 2026-11-01.
  Photos with burnt-in text are cut with `CROP`. build.py dedupes product photos.
- Home (`src/app/[lang]/page.tsx` + `HOME` in content.ts): hero (комплекти / піжами / sexy) → 2 big + 4 small category
  tiles → новинки (hanger-only shots last, `HOME.freshLast`) → «Обирають найчастіше» trio → reels «На тілі» (public/video)
  → Sexy rail → gift certificate banner → store banner (address, hours) → Instagram row.
- Live: https://tilky-tobi.vercel.app (user's own Vercel, team plvn — NOT vladgogal/ship.sh); redeploy `vercel deploy --prod --yes --scope plvn1`. GitHub plvn-code/tilky-tobi.
- Wordmark «TILKY TOBI» (text, Playfair); favicon/OG from `scripts/brand.py`.
- Screenshots: `node ~/Desktop/_ig/cdpshot.mjs <url> <out.png> <width> [mobile=1]` (pass `0` for desktop).
- domino.ua fonts: Gill Sans Nova (paid) → system Gill Sans on Apple devices → Alegreya Sans; Playfair Display as is.

# Client store built on the shared shop template

**Talk to the user in Russian.** The client section at the top of this file says who the client is, the languages and
the port. Read `docs/STATUS.md` first.

## How the site is put together
- Template source: `~/Desktop/_shoptpl` (white onebyone.ua style, from LAIMA/Brooklyn). Shared code is copied into a site
  with `~/Desktop/_ig/sync.sh <folder>` — it never touches the site's own files:
  `src/lib/site.ts` (facts, languages, currency, chat), `src/content.ts` (all brand copy), `scripts/catalog.py`,
  `src/data/`, `public/`, `src/app/site.css`, icons/OG image, `CLAUDE.md`, `docs/`. Fix shared bugs in the template, then sync.
- Languages: `site.langs` — first is the default (no URL prefix), the second (kz) lives under `/kz/…`.
  Texts are `{ ru, kz }`; `ru` is the **primary slot** (it holds Ukrainian on a Ukrainian site). Interface strings
  are Russian in code and go through `src/lib/ua.ts` on Ukrainian sites (`tr(lang, ru, kz, ua?)`).
- Orders: `/checkout` → `api/orders` → Telegram if `TELEGRAM_BOT_TOKEN`+`TELEGRAM_CHAT_ID`, otherwise the order text is
  sent to the brand's chat (`site.chat`: WhatsApp prefilled; Direct/Telegram/Viber — text copied, chat opened).
- Wordmark = text (`site.logoText`), or a traced PNG via `site.logo` (CSS mask).

## Commands
```bash
./scripts/restart.sh                          # build + restart preview on the port in .port
npm run lint && npx tsc --noEmit              # must stay clean
PY=~/Desktop/nudes/research/.venv/bin/python
$PY -I scripts/prep.py <name>                 # ~/Desktop/_ig/<name>.json → research/ (posts since 2026-09-01)
$PY -I scripts/fetch.py covers|<code>…        # photos → research/raw/<code>_<i>.jpg (CDN links expire in days → re-scrape)
$PY -I scripts/frames.py <code>…              # 10 frames per reel → research/raw/<code>_f0…f9.jpg
$PY -I scripts/covers.py <sheet> · rows.py <sheet> <code>…   # contact sheets → research/sheets
$PY -I scripts/build.py                       # catalog.py + raw → src/data/catalog.json + public/images/{p,ed}
$PY -I scripts/reels.py <code>[:start]…       # muted loops → public/video
$PY -I scripts/brand.py "WORD" "SUBLINE" ed1 ed2 ed3   # icon, apple-icon, OG image
```
`node_modules` → symlink to `~/Desktop/nudes/node_modules`. Raw frames are deleted after a build (low disk).

## Rules
- Only facts from the brand's Instagram (bio, captions, highlights). No invented prices, sizes, addresses, history.
- Cards are 2:3 (`RATIO` in catalog.py); avoid frames with two people or items on hangers when a worn shot exists.
- Never put state-driven classes on a `[data-reveal]` element. Check 390 px and 1440 px (and the second language).
