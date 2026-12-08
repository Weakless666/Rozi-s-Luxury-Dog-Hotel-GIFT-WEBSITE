# Как е изградено SEO-то

## Рендиране

`npm run build` прави четири стъпки:

1. `vite build` – клиентският бъндъл в `dist/`.
2. `vite build --ssr src/entry-server.tsx --outDir dist-ssr` – сървърна версия на приложението.
3. `node scripts/prerender-seo.mjs` – за всеки адрес от `routeSeo` рендира пълния HTML (React `renderToPipeableStream` с `progressiveChunkSize: MAX` – съдържанието е вградено, не стриймнато), попълва мета таговете и JSON-LD и записва `dist/<път>.html`, `404.html` и `sitemap.xml`.
4. `node scripts/seo-check.mjs` – регресионни проверки; при грешка build-ът спира и Vercel не качва.

В браузъра `src/main.tsx` използва `hydrateRoot`, когато HTML-ът вече е рендиран, и `createRoot` при `npm run dev`.

Важно: компонент над `<Suspense>` в `AppContent` **не трябва** да сменя състояние в `useEffect` при първото зареждане. Иначе React изтрива готовия HTML (виж `DeferredChatBot.tsx`).

## Един източник за SEO данните

| Файл | Съдържа |
|---|---|
| `src/config/seo.ts` | `routeSeo` (title, description, h1, label, robots, тип на страницата), schema функциите |
| `src/data/contentPages.ts` | Страниците за услуги, информация и съвети – текст, FAQ, цени, свързани страници |
| `src/data/faqs.ts` | Общите въпроси и отговори |
| `index.html` | Шаблон: WebSite и LocalBusiness schema, OG снимка, сигурност |

Нова страница от тип „съдържание“ = нов запис в `contentPages.ts`. Маршрутът, мета таговете, schema-та, sitemap-ът, футърът (ако се добави) и тестовете се обновяват автоматично.

## Динамично съдържание

Галерията и кучетата за осиновяване идват от базата (`/api/site-data`). Prerender-ът ги вгражда в HTML-а при build (`<script id="site-data">`), а браузърът ги обновява веднага. Затова посетителите виждат промените от админ панела до секунди, а Google – след следващото качване.

## Скорост

- Шрифт: само Inter Variable от собствения домейн (`@fontsource-variable/inter`), preload на кирилица и латиница, `Inter Fallback` с `size-adjust`, за да няма разместване.
- Главната снимка е видима без анимация и с `fetchPriority="high"`.
- Галерията ползва 640px миниатюри (`public/images/thumbs`, или `thumb_url` от базата).
- Страниците и чатботът се зареждат на части (`lazy`).
- `MotionConfig reducedMotion="user"` спазва настройката „намалено движение“.

## Конверсии

`src/components/ConversionTracker.tsx` брои кликовете на телефон, имейл, Instagram, Facebook и Google Maps като събития във Vercel Analytics. Чатботът брои отварянето си. Подробно: `ANALYTICS-SETUP.md`.

## Доверие (E-E-A-T)

- Статиите показват „Обновено на …“ (`<time>`), което съвпада с `dateModified` в `Article`.
- `LocalBusiness` има `founder` – Roza, с връзка към „За нас“, където е нейната история.
- Отзивите на началната страница не се маркират като `Review`: Google не показва звезди за отзиви, които бизнесът публикува за себе си.

## Проверка на живия сайт

`npm run test:live` (`scripts/smoke-live.mjs`) чете sitemap-а на живия сайт и проверява всяка страница. Пуска се след качване. Подробно: `SEO-MAINTENANCE.md`.

## Потвърждение в Google и Bing

Задайте във Vercel → Settings → Environment Variables (Production) и качете отново:

- `GOOGLE_SITE_VERIFICATION` – кодът от метода „HTML tag“ в Search Console
- `BING_SITE_VERIFICATION` – кодът от Bing Webmaster Tools

Prerender-ът добавя съответните `<meta>` тагове само ако променливата е зададена.
