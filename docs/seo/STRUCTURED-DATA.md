# Структурирани данни (JSON-LD)

Всички схеми са в `<head>` като `application/ld+json`. Знакът `<` се кодира като `<`, за да не може текст да затвори тага.

| Схема | Къде | Източник |
|---|---|---|
| `WebSite` (`#website`) | всички страници | `index.html` |
| `LocalBusiness` (`#business`) | всички страници | `index.html` – адрес, телефон, работно време, услуги с цени, профили в социалните мрежи |
| `WebPage` / `AboutPage` / `ContactPage` / `CollectionPage` | всяка страница | `getWebPageSchema()` в `src/config/seo.ts` |
| `BreadcrumbList` | всяка страница | `getBreadcrumbSchema()` – статиите са „Начало › Съвети › Статия“ |
| `FAQPage` | `/` и страниците с въпроси | `getFaqSchema()` – само въпросите, които се виждат на страницата |
| `Service` + `Offer` | настаняване, дневна ясла, транспорт | `getContentSchema()` – цената е от `contentPages.ts` |
| `Article` | статиите в „Съвети“ | `getContentSchema()` |
| `ItemList` | `/saveti` | `getContentSchema()` |

## Какво нарочно липсва

- **`AggregateRating` / `Review`** – Google не показва звезди за отзиви, които бизнесът публикува сам за себе си, а реални данни от Google отзиви нямаме.
- **`email`** – домейнът на имейлите не съществува.
- **`paymentAccepted`** – начинът на плащане не е описан на сайта.
- Правило: в schema влиза само информация, която я има видимо на сайта. Сайтът е източникът на истина, а не чатботът.

## FAQ rich results

Google показва FAQ резултати главно за правителствени и здравни сайтове, така че звезди или разгъващи се въпроси в Google са малко вероятни. Схемата остава полезна за Bing и за AI търсачките.

## Проверка

- https://search.google.com/test/rich-results – поставете адреса на страница
- https://validator.schema.org/
- `npm run test:seo` проверява, че всяка JSON-LD схема е валиден JSON и че всяка страница има `BreadcrumbList`.
