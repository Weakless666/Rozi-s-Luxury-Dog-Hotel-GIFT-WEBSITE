# Анализ на посещенията и конверсии

## Какво има

- **Vercel Web Analytics** (`@vercel/analytics`): посещения, страници, източници. Не ползва бисквитки и не събира лични данни, затова не изисква съгласие. Вижда се във Vercel → Analytics.
- **Събития (конверсии)**. Акаунтът във Vercel е Pro, където събитията са налични. Виждат се във Vercel → Analytics → Events:

| Събитие | Кога | Къде в кода |
|---|---|---|
| `Phone Click` | клик на връзка `tel:` | `src/components/ConversionTracker.tsx` |
| `Email Click` | клик на `mailto:` | `ConversionTracker.tsx` |
| `Instagram Click` | връзка към instagram.com или бутонът в прозореца „Резервация“ (`source: booking-modal`) | `ConversionTracker.tsx`, `BookingModal.tsx` |
| `Facebook Click` | връзка към facebook.com | `ConversionTracker.tsx` |
| `Map Click` | връзка към Google Maps | `ConversionTracker.tsx` |
| `Chatbot Open` | отваряне на чатбота | `ChatBot.tsx` |

Всяко събитие носи `page` – страницата, от която е кликнато. `ConversionTracker` слуша на ниво документ, затова всеки клик се брои веднъж. В админ панела не се зарежда.

Събитията не се записват при `npm run dev` и на локален сървър, а само на Vercel.

## Какво няма и защо

Google Analytics 4, Google Tag Manager и Microsoft Clarity **не са добавени**: липсват ID-та на акаунти, а и трябва да се заредят само след „Приеми“ в банера за бисквитки (GDPR).

## Ако искате GA4

1. Създайте GA4 свойство и вземете Measurement ID (`G-XXXXXXX`).
2. Заредете GA4 само ако `localStorage.cookiePreferences.analytics === true` (`CookieConsent.tsx` записва избора).
3. Пратете същите събития от `ConversionTracker` и към GA4 и ги маркирайте като ключови събития.
4. Свържете GA4 със Search Console.

## IndexNow (Bing, Yandex)

Не е включен. Изпраща нови адреси към Bing веднага, но изисква ключ на сайта и заявка след всяко качване. При 21 страници и редовно обхождане ползата е малка.
