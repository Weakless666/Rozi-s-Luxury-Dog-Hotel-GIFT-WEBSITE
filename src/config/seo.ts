export const SITE_URL = 'https://www.rozi-dog-hotel.eu'
export const SITE_NAME = "Rozi's Luxury Dog Hotel"

export const DEFAULT_KEYWORDS = [
  'хотел за кучета',
  'хотел за кучета Сапарева баня',
  'настаняване на кучета',
  'дневна ясла за кучета',
  'грижа за кучета',
  'луксозен хотел за кучета',
  'кучешки хотел',
  'dog hotel Bulgaria',
  'Сапарева баня',
  'Кюстендил'
].join(', ')

export interface PageSeo {
  title: string
  description: string
  keywords?: string
  h1: string
  label?: string
  pageType?: string
  robots?: string
}

export const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
export const NOINDEX_ROBOTS = 'noindex, follow'

const defaultDescription =
  'Луксозен хотел за кучета в Сапарева баня – настаняване, дневна ясла, транспорт и 24/7 грижа. Вашият хотел за кучета с любов и внимание към всеки гост.'

export const routeSeo: Record<string, PageSeo> = {
  '/': {
    title: 'Хотел за кучета Сапарева баня | Rozi\'s',
    description:
      'Хотел за кучета в Сапарева баня от 55€/нощ. Дневна ясла 25€ и транспорт от София 30€. 24/7 грижа. Обадете се: 0882 739 396.',
    keywords: DEFAULT_KEYWORDS,
    h1: 'Луксозен хотел за кучета в Сапарева баня',
    label: 'Начало'
  },
  '/about': {
    title: 'За нас | Хотел за кучета Сапарева баня',
    description:
      'Кои сме ние: Rozi\'s Luxury Dog Hotel – хотел за кучета в Сапарева баня с индивидуална грижа, двор и 24/7 присъствие.',
    keywords: 'хотел за кучета, за нас, Сапарева баня, грижа за кучета, Rozi',
    h1: 'За хотела за кучета в Сапарева баня',
    label: 'За нас',
    pageType: 'AboutPage'
  },
  '/services': {
    title: 'Цени | Хотел за кучета от 55€ | Rozi\'s',
    description:
      'Цени на хотел за кучета: нощувка 55€, дневна ясла 25€, транспорт София 30€ в една посока. Сапарева баня.',
    keywords: 'хотел за кучета цени, настаняване кучета, дневна ясла, такси кучета София',
    h1: 'Цени на хотел за кучета',
    label: 'Цени'
  },
  '/gallery': {
    title: 'Галерия | Хотел за кучета Сапарева баня',
    description:
      'Снимки от хотела за кучета в Сапарева баня – двор, стаи, разходки и гости на Rozi\'s Luxury Dog Hotel.',
    keywords: 'хотел за кучета снимки, галерия кучета, Сапарева баня',
    h1: 'Галерия на хотела за кучета',
    label: 'Галерия',
    pageType: 'CollectionPage'
  },
  '/contact': {
    title: 'Контакти | Хотел за кучета Сапарева баня',
    description:
      'Резервация за хотел за кучета: 0882 739 396, ул. Германея 60, Сапарева баня. Пишете ни или се обадете.',
    keywords: 'хотел за кучета контакти, Сапарева баня хотел кучета, резервация куче',
    h1: 'Контакти – хотел за кучета Сапарева баня',
    label: 'Контакти',
    pageType: 'ContactPage'
  },
  '/adopt': {
    title: 'Осиновяване на кучета | Rozi\'s Dog Hotel',
    description: 'Осиновяване на кучета чрез Rozi\'s Luxury Dog Hotel в Сапарева баня. В момента няма свободни кучета.',
    h1: 'Осиновете любов',
    label: 'Осиновяване',
    // Страницата е празна, докато няма кучета за осиновяване – при build се индексира, ако има
    robots: NOINDEX_ROBOTS
  },
  '/privacy-policy': {
    title: 'Политика за поверителност | Rozi\'s',
    description: 'Политика за поверителност на Rozi\'s Luxury Dog Hotel – хотел за кучета в Сапарева баня.',
    h1: 'Политика за поверителност',
    label: 'Поверителност'
  },
  '/terms-of-service': {
    title: 'Общи условия | Rozi\'s Dog Hotel',
    description: 'Общи условия за ползване на услугите на хотела за кучета Rozi\'s Luxury Dog Hotel.',
    h1: 'Общи условия',
    label: 'Условия'
  },
  '/cookie-policy': {
    title: 'Политика за бисквитки | Rozi\'s',
    description: 'Политика за бисквитки на сайта на Rozi\'s Luxury Dog Hotel – хотел за кучета.',
    h1: 'Политика за бисквитки',
    label: 'Бисквитки'
  },
  '/admin': {
    title: 'Админ панел | Rozi\'s',
    description: 'Управление на снимките и кучетата за осиновяване.',
    h1: 'Админ панел',
    label: 'Админ панел',
    robots: 'noindex, nofollow'
  }
}

export const faqs = [
  {
    question: 'Колко струва хотел за кучета в Сапарева баня?',
    answer: 'Нощувката в Rozi\'s Luxury Dog Hotel е 55€. В цената са включени настаняване, хранения и 24/7 грижа.'
  },
  {
    question: 'Имате ли дневна ясла за кучета?',
    answer: 'Да. Дневната ясла е 25€ за ден без нощувка – грижа, игри и разходки в Сапарева баня.'
  },
  {
    question: 'Правите ли транспорт на кучета от София?',
    answer: 'Да. Транспортът е 30€ в една посока за София и София област.'
  },
  {
    question: 'Какви документи и ваксини са нужни за престоя?',
    answer: 'Нужни са поставена годишна ваксина против бяс, европейски паспорт или здравна книжка, вътрешно и външно обезпаразитяване през последните 20 дни и чип на името на собственика.'
  },
  {
    question: 'Приемате ли кучета от всички породи и размери?',
    answer: 'Да. Приемаме кучета от всички породи и размери, без ограничение в теглото.'
  },
  {
    question: 'Мога ли да донеса храната на кучето си?',
    answer: 'Да. Ако искате кучето да остане на същата храна като у дома, можете да я донесете.'
  },
  {
    question: 'Кога мога да оставя и да взема кучето си?',
    answer: 'Приемаме гости всеки ден от 8:00 до 20:00. При взимане след 12:00 в последния ден от престоя се доплащат 25€ за дневни грижи.'
  },
  {
    question: 'Къде се намира хотелът за кучета?',
    answer: 'ул. Германея 60, 2650 Сапарева баня, област Кюстендил. Телефон: +359 882 739 396.'
  },
  {
    question: 'Как да резервирам място за куче?',
    answer: 'Обадете се на +359 882 739 396 или пишете в Instagram @rozis_luxury_dog_hotel. Препоръчваме резервация 3–5 дни предварително.'
  }
]

export const notFoundSeo: PageSeo = {
  title: `Страницата не е намерена | ${SITE_NAME}`,
  description: defaultDescription,
  keywords: DEFAULT_KEYWORDS,
  h1: 'Страницата не е намерена',
  robots: NOINDEX_ROBOTS
}

export function normalizePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}

export function getPageSeo(pathname: string): PageSeo {
  return routeSeo[normalizePath(pathname)] ?? notFoundSeo
}

export function getCanonicalUrl(path: string): string {
  return `${SITE_URL}${path}`
}

export function getBreadcrumbSchema(path: string) {
  const items = [{ '@type': 'ListItem', position: 1, name: 'Начало', item: `${SITE_URL}/` }]
  if (path !== '/') {
    const seo = getPageSeo(path)
    items.push({ '@type': 'ListItem', position: 2, name: seo.label ?? seo.h1, item: getCanonicalUrl(path) })
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items
  }
}

export function getWebPageSchema(path: string) {
  const seo = getPageSeo(path)
  const url = getCanonicalUrl(path)

  return {
    '@context': 'https://schema.org',
    '@type': seo.pageType ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: seo.title,
    description: seo.description,
    inLanguage: 'bg-BG',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#business` }
  }
}

export function getFaqSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
  }
}
