# Поддръжка на SEO

## Автоматични проверки

| Команда | Кога | Какво проверява |
|---|---|---|
| `npm run build` (включва `npm run test:seo`) | при всяко качване във Vercel | готовия HTML на всички страници; при грешка качването спира |
| `npm run test:live` | след качване | живия сайт: статуси, canonical, noindex, 404, пренасочвания |
| Lighthouse (`npx lighthouse@12 <url> --preset=desktop` или мобилно по подразбиране) | веднъж месечно | скорост, достъпност |

### `test:seo` (готовият HTML)

- Точно един `<h1>`
- Уникални `<title>` и `meta description`
- `canonical` = собственият абсолютен адрес с `https://www.`, а `og:url` съвпада с него
- `<html lang="bg">`, без `meta keywords`
- Поне 150 думи текст, без стрийм маркери (`<!--$?-->`)
- `BreadcrumbList` и валиден JSON-LD
- `alt` на всяка снимка
- Няма вътрешни връзки към несъществуващи страници
- Sitemap = точно индексируемите страници; `404.html` и `/admin` са `noindex`
- `robots.txt` сочи sitemap-а и не блокира сайта

### `test:live` (живият сайт)

- Всяка страница от sitemap-а → 200, правилен canonical, без noindex
- Несъществуваща страница → 404
- `/admin` → `X-Robots-Tag: noindex`
- `http://` → `https://` и адресът без www → `www` с постоянно пренасочване

## Ръчно при промяна на страница

- Заглавията следват реда h1 → h2 → h3
- Цените, часовете и изискванията съвпадат навсякъде: страници, FAQ, чатбот, schema в `index.html`
- Сайтът е източникът на истина; чатботът само го повтаря

## Нова страница за съдържание

1. Добавете запис в `src/data/contentPages.ts` (path, title, description, h1, label, kind, updated, текст, related).
2. По желание добавете връзка във футъра (`src/components/Footer.tsx`) или от свързани страници.
3. `npm run build` – страницата се рендира, влиза в sitemap-а и минава през тестовете.
4. След качване: `npm run test:live` и „Заявка за индексиране“ в Search Console.

## Редовно

| Кога | Какво |
|---|---|
| Седмично | Search Console → „Страници“ (нови грешки) и „Ефективност“; Google Business Profile – отговор на всеки отзив; Vercel → Analytics → Events |
| Месечно | Lighthouse на `/`, `/gallery`, една услуга и една статия; нова статия в „Съвети“ |
| На 3 месеца | Core Web Vitals от реални потребители в Search Console; преглед на `COMPETITOR-ANALYSIS.md` и `ORGANIC-GROWTH-ROADMAP.md` |
