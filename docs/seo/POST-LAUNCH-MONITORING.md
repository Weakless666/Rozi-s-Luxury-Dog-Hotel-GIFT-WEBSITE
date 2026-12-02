# Наблюдение след качване

## След всяко качване (2 минути)

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://www.rozi-dog-hotel.eu/
curl -s -o /dev/null -w "%{http_code}\n" https://www.rozi-dog-hotel.eu/nqma-takava-stranica
curl -s https://www.rozi-dog-hotel.eu/sitemap.xml | grep -c "<loc>"
```

Очаквано: `200`, `404` и броят адреси от последния build (сега 21 страници + снимките).

## Седмично

- Search Console → „Страници“: нови грешки или „Открита – в момента не е индексирана“
- Search Console → „Ефективност“: заявки, кликове, средна позиция
- Google Business Profile: нови отзиви (отговаряйте на всеки)

## Месечно

- Lighthouse мобилно на `/`, `/gallery`, една услуга и една статия
- Search Console → „Основни показатели“ (реални потребители, след като се натрупат данни)
- Нова статия в „Съвети“ (`src/data/contentPages.ts`)

## План

| Срок | Задачи |
|---|---|
| 30 дни | Search Console и Bing с потвърждение; Google Business Profile; реален имейл; поправка на чатбота; пренасочване 308; първите 5 отзива в Google |
| 60 дни | 2 нови статии; WebP/AVIF за главната снимка и галерията; GA4 със съгласие, ако е нужен; сравнение на заявките в Search Console с `KEYWORD-MAPPING.md` |
| 90 дни | Обогатяване на страниците, които получават показвания, но малко кликове; местни препратки (ветеринари, туристически сайтове); преглед на Core Web Vitals от реални потребители |
