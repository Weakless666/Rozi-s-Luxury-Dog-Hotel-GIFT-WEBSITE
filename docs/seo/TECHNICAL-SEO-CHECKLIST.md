# Технически чеклист

✅ проверено автоматично с `npm run test:seo` · 👁 проверява се ръчно

## За всяка нова или променена страница

- ✅ Точно един `<h1>`
- ✅ Уникални `<title>` и `meta description`
- ✅ `canonical` = собственият абсолютен адрес с `https://www.`
- ✅ `og:url` = canonical
- ✅ `<html lang="bg">`
- ✅ Поне 150 думи текст в готовия HTML
- ✅ Няма стрийм маркери (`<!--$?-->`) – съдържанието е в HTML-а
- ✅ `BreadcrumbList` и валиден JSON-LD
- ✅ Всяко `<img>` има `alt` (празен `alt=""` само за декоративни)
- ✅ Няма вътрешни връзки към несъществуващи страници
- ✅ Индексируемите страници са в sitemap-а, а `noindex` страниците не са
- ✅ Няма `meta keywords`
- 👁 Заглавията следват реда h1 → h2 → h3
- 👁 Текстът и цените съвпадат с останалия сайт и с чатбота

## За сайта

- ✅ `404.html` е `noindex` и без canonical
- ✅ `/admin` е `noindex`, извън sitemap-а и с `X-Robots-Tag: noindex, nofollow`
- ✅ `robots.txt` сочи sitemap-а и не блокира сайта
- 👁 `curl -I https://www.rozi-dog-hotel.eu/nqma` → 404
- 👁 `curl -I http://rozi-dog-hotel.eu/` → едно пренасочване към `https://www.`
- 👁 Lighthouse мобилно: SEO 100, Accessibility ≥ 95, CLS < 0.1
