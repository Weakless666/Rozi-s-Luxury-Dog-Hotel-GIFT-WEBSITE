# Search Console, Bing и бизнес профили

## Google Search Console

1. Свойство: **Домейн** `rozi-dog-hotel.eu` (потвърждава се с DNS запис) или **Префикс на URL** `https://www.rozi-dog-hotel.eu/` – задължително с `www`.
2. При „HTML таг“: копирайте само стойността на `content` и я задайте като `GOOGLE_SITE_VERIFICATION` във Vercel (Production), после качете отново.
3. „Sitemap-и“ → `https://www.rozi-dog-hotel.eu/sitemap.xml`. Статусът „Не може да се извлече“ в първите дни е нормален, докато Google обработи заявката.
4. „Проверка на URL“ → „Заявка за индексиране“ за `/`, `/services`, `/nastanyavane-na-kucheta`, `/hotel-za-kucheta-sofia`.

## Bing Webmaster Tools

- https://www.bing.com/webmasters → „Import from Google Search Console“ (най-бързо), или
- задайте `BING_SITE_VERIFICATION` и качете отново.

Bing захранва и търсенето в ChatGPT и Copilot.

## Бизнес профили

| Услуга | Защо |
|---|---|
| Google Business Profile | Карта, „хотел за кучета наблизо“, отзиви – най-важното за местни търсения |
| Bing Places | Карти в Bing и Copilot |
| Apple Business Connect | Apple Maps на iPhone |

Името, адресът и телефонът трябва да са точно като на сайта: **Rozi's Luxury Dog Hotel**, ул. Германея 60, 2650 Сапарева баня, +359 882 739 396.

## Vercel

- Settings → Domains: `rozi-dog-hotel.eu` → пренасочване към `www.rozi-dog-hotel.eu` с **308** (сега е 307).
- Preview deployments са защитени с Vercel Authentication и не се индексират.
