import { contentPages, getContentPage } from '../data/contentPages'
import { faqs } from '../data/faqs'

export { faqs }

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
  /** Дата за lastmod в sitemap-а */
  updated?: string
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

for (const page of contentPages) {
  routeSeo[page.path] = {
    title: page.title,
    description: page.description,
    h1: page.h1,
    label: page.label,
    pageType: page.kind === 'hub' ? 'CollectionPage' : undefined,
    updated: page.updated
  }
}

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
    const parent = getContentPage(path)?.parent
    for (const crumbPath of parent ? [parent, path] : [path]) {
      const seo = getPageSeo(crumbPath)
      items.push({ '@type': 'ListItem', position: items.length + 1, name: seo.label ?? seo.h1, item: getCanonicalUrl(crumbPath) })
    }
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

/** Service, FAQPage или Article за страниците от contentPages. */
export function getContentSchema(path: string) {
  const page = getContentPage(path)
  if (!page) return null

  const url = getCanonicalUrl(path)
  const business = { '@id': `${SITE_URL}/#business` }
  const graph: Record<string, unknown>[] = []

  if (page.offer) {
    graph.push({
      '@type': 'Service',
      '@id': `${url}#service`,
      name: page.offer.name,
      serviceType: page.offer.name,
      description: page.description,
      url,
      provider: business,
      areaServed: ['Сапарева баня', 'Дупница', 'Кюстендил', 'София'],
      offers: {
        '@type': 'Offer',
        price: page.offer.price,
        priceCurrency: 'EUR',
        description: `${page.offer.price}€ ${page.offer.unit}`,
        url
      }
    })
  }

  if (page.kind === 'guide') {
    graph.push({
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: page.h1,
      description: page.description,
      inLanguage: 'bg-BG',
      datePublished: page.updated,
      dateModified: page.updated,
      image: `${SITE_URL}/images/og-image.jpg`,
      author: business,
      publisher: business,
      mainEntityOfPage: url
    })
  }

  if (page.kind === 'hub') {
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}#articles`,
      itemListElement: contentPages
        .filter((item) => item.kind === 'guide')
        .map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.h1, url: getCanonicalUrl(item.path) }))
    })
  }

  if (page.faqs?.length) {
    graph.push({ ...getFaqSchema(page.faqs), '@context': undefined, '@id': `${url}#faq` })
  }

  return graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null
}

export function getFaqSchema(items = faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
  }
}
