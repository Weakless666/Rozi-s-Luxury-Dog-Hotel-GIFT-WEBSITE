# SEO одит – Rozi's Luxury Dog Hotel

Последна проверка: 2026-12-02. Сайт: https://www.rozi-dog-hotel.eu

## Стак

| Част | Технология |
|---|---|
| Интерфейс | React 19, TypeScript, React Router 6, Tailwind 3, Framer Motion 11 |
| Build | Vite 5 + собствен prerender (`scripts/prerender-seo.mjs`) |
| Хостинг | Vercel (статичен `dist/` + Vercel Functions в `api/`) |
| Данни | Neon Postgres (снимки, кучета), Vercel Blob (качени снимки) |
| Език | само български (`bg`) |

## Проблеми

Статус: ✅ поправено и проверено · ⚠️ частично · ⛔ блокирано (нужна е информация или достъп от собственика)

| ID | Сериозност | Проблем | Доказателство | Решение | Статус |
|---|---|---|---|---|---|
| SEO-01 | Critical | Съдържанието идваше само след JavaScript | 74 думи в суровия HTML на `/services` | Build-time рендиране на всяка страница (`src/entry-server.tsx`, `scripts/prerender-seo.mjs`) | ✅ 310–918 думи на страница |
| SEO-02 | Critical | Несъществуващи адреси връщаха 200 (soft 404) | `curl /nqma` → 200 | `404.html` + премахнат catch-all rewrite във `vercel.json` | ✅ връща 404 |
| SEO-03 | Critical | При зареждане React изтриваше готовия HTML и показваше индикатор | CLS 0.4–0.99, LCP render delay 3–5 s | Чатботът е изнесен в `DeferredChatBot` със собствено състояние | ✅ CLS 0 |
| SEO-04 | High | Скрит H1 дублираше реалния | 2 × `<h1>` на страница | Скритият блок е премахнат | ✅ |
| SEO-05 | High | Главната снимка беше 2.9 MB PNG | `hero.png` 2941 KB | `hero.jpg` 228 KB | ✅ |
| SEO-06 | High | Невалиден schema тип `PetBoarding` | Schema.org няма такъв тип | `LocalBusiness` с `@id` връзки | ✅ |
| SEO-07 | High | Шрифтове от Google Fonts (3 семейства, 15 тегла), от които се ползваше само Inter | `getComputedStyle` → Inter навсякъде | Самостоятелно хостнат Inter Variable, preload, резервен шрифт с еднакви размери | ✅ |
| SEO-08 | High | Имейлите на сайта са на несъществуващ домейн `rozis-dog-hotel.com` | DNS: NXDOMAIN | Всички адреси са сменени на `info@rozi-dog-hotel.eu`. Домейнът още няма пощенски сървър (MX сочи към Vercel) – трябва да се настрои поща | ⚠️ |
| SEO-09 | Medium | Липсваха страници за конкретни услуги и въпроси | 8 URL в sitemap | 14 нови страници (услуги, информация, съвети) | ✅ 21 URL |
| SEO-10 | Medium | Ръчно поддържан sitemap | `public/sitemap.xml` | Генерира се при build от `routeSeo` + снимките от базата | ✅ |
| SEO-11 | Medium | `og:image` с грешни размери | 2048×1346 обявено като 1200×630 | `og-image.jpg` 1200×630 | ✅ |
| SEO-12 | Medium | Дублирани twitter тагове при навигация | `property=` вместо `name=` | `SeoManager` поправен | ✅ |
| SEO-13 | Medium | Грешен ред на заглавията | Lighthouse `heading-order` | `Testimonials` h4→h3, `ContactHero` h3→h2 | ✅ |
| SEO-14 | Medium | Празната страница „Осиновяване“ се индексираше | 0 кучета | `noindex`, докато няма кучета; автоматично `index` при build, ако има | ✅ |
| SEO-15 | Low | Остарял `meta keywords` и `meta language` | – | Премахнати; тест забранява връщането им | ✅ |
| SEO-16 | Low | Грешен `geo.region` (`BG-42` не съществува) | ISO 3166-2:BG | `BG-10` (Кюстендил) | ✅ |
| SEO-17 | Low | `robots.txt` блокираше `/api/site-data`, който страниците ползват | – | `Allow: /api/site-data` | ✅ |
| SEO-18 | Low | Адресът без www пренасочваше с 307 (временно) | `curl -I https://rozi-dog-hotel.eu` | Сменено във Vercel → Domains | ✅ потвърдено от `npm run test:live` (2026-12-08) |
| SEO-19 | Low | Чатботът твърдеше неща, които ги няма на сайта (транспорт „50лв“, 8 служители, отстъпки, груминг и др.) | `src/components/ChatBot.tsx` | Пренаписан: 17 въпроса, само с информация от сайта | ✅ |
| SEO-20 | Medium | Главната снимка 228 KB JPEG | LCP 4.1 s мобилно | `hero-1200.webp` (91 KB) / `hero-1600.webp` със `srcset` | ✅ LCP 3.4 s |
| SEO-21 | Low | Галерията не е в WebP/AVIF | Lighthouse `modern-image-formats` ~200 KB | JPEG миниатюри 640px вече са въведени; WebP изисква промяна и в админ панела | ⚠️ |
| SEO-22 | Medium | Не се измерваха обажданията и кликовете | Няма събития във Vercel Analytics | `ConversionTracker` + чатбот + бутона за Instagram | ✅ в кода; данните се появяват след качване |
| SEO-23 | Low | Статиите нямаха видима дата | – | „Обновено на …“ с `<time>`, съвпада с `dateModified` | ✅ |
| SEO-24 | Low | Няма автоматична проверка на живия сайт | – | `npm run test:live` (`scripts/smoke-live.mjs`) | ✅ 27/27 |

## Неприложими фази

- **Многоезичност** – сайтът е само на български; `hreflang` е `bg` + `x-default` към същия URL.
- **Онлайн магазин** – няма продукти, количка или плащане.
- **Видео** – сайтът няма видео съдържание.
