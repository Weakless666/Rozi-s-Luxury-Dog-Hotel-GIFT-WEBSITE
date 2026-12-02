import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { neon } from '@neondatabase/serverless'

const dist = path.resolve('dist')
const ssrDir = path.resolve('dist-ssr')
const templatePath = path.join(dist, 'index.html')

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html missing. Run vite build first.')
  process.exit(1)
}

// Шрифтът за кирилица и латиница се зарежда веднага, за да не се сменя текстът късно
const fontPreloads = fs
  .readdirSync(path.join(dist, 'assets'))
  .filter((file) => /^inter-(latin|cyrillic)-wght-normal-[\w-]+\.woff2$/.test(file))
  .map((file) => `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ')

const template = fs
  .readFileSync(templatePath, 'utf8')
  .replace('</head>', () => `    ${fontPreloads}\n  </head>`)
const {
  DEFAULT_ROBOTS,
  getBreadcrumbSchema,
  getCanonicalUrl,
  getContentSchema,
  getFaqSchema,
  getStaticSiteData,
  getWebPageSchema,
  notFoundSeo,
  renderRoute,
  routeSeo,
  setInitialSiteData
} = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

const SITE_URL = 'https://www.rozi-dog-hotel.eu'

// Кодовете за потвърждение се задават като env променливи във Vercel, не в кода
const verificationTags = [
  ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
  ['msvalidate.01', process.env.BING_SITE_VERIFICATION]
]
  .filter(([, value]) => value && /^[\w-]+$/.test(value))
  .map(([name, value]) => `<meta name="${name}" content="${value}" />`)
  .join('\n    ')
const DATA_ROUTES = new Set(['/gallery', '/adopt'])

async function loadSiteData() {
  if (!process.env.DATABASE_URL) {
    console.warn('DATABASE_URL is not set, prerendering the built-in gallery.')
    return getStaticSiteData()
  }

  try {
    const sql = neon(process.env.DATABASE_URL)
    const [photos, dogs] = await Promise.all([
      sql`SELECT * FROM gallery_photos ORDER BY sort_order, id`,
      sql`SELECT * FROM adopt_dogs WHERE NOT is_adopted ORDER BY created_at DESC, id DESC`
    ])
    return {
      photos: photos.map((row) => ({
        id: row.id,
        title: row.title,
        category: row.category,
        imageUrl: row.image_url,
        thumbUrl: row.thumb_url,
        type: 'image'
      })),
      dogs: dogs.map((row) => ({
        id: row.id,
        name: row.name,
        breed: row.breed,
        age: row.age,
        gender: row.gender,
        size: row.size,
        description: row.description,
        medicalInfo: row.medical_info,
        personality: row.personality,
        images: row.images,
        isAdopted: row.is_adopted,
        dateAdded: new Date(row.created_at).toISOString()
      }))
    }
  } catch (error) {
    console.warn('Could not load site data, prerendering the built-in gallery.', error)
    return getStaticSiteData()
  }
}

const siteData = await loadSiteData()
setInitialSiteData(siteData)

function xmlEscape(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function imageEntry(url) {
  const loc = url.startsWith('http') ? url : `${SITE_URL}${url}`
  return `    <image:image><image:loc>${xmlEscape(loc)}</image:loc></image:image>`
}

const SITEMAP_DEFAULT_DATE = '2026-11-26'
const LEGAL_ROUTES = new Set(['/privacy-policy', '/terms-of-service', '/cookie-policy'])

function sitemapImages(route) {
  if (route === '/') return ['/images/hero.jpg', '/images/og-image.jpg']
  if (route === '/gallery') return siteData.photos.map((photo) => photo.imageUrl)
  if (route === '/adopt') return siteData.dogs.flatMap((dog) => dog.images)
  return []
}

// Sitemap-ът се генерира от всички индексируеми страници, за да не се забравя нова страница
function writeSitemap(pages) {
  const entries = pages
    .filter((page) => !(page.seo.robots ?? DEFAULT_ROBOTS).includes('noindex'))
    .map(({ route, seo }) => {
      const priority = route === '/' ? '1.0' : LEGAL_ROUTES.has(route) ? '0.3' : '0.8'
      const lines = [
        `    <loc>${getCanonicalUrl(route)}</loc>`,
        `    <lastmod>${seo.updated ?? SITEMAP_DEFAULT_DATE}</lastmod>`,
        `    <priority>${priority}</priority>`,
        ...sitemapImages(route).map(imageEntry)
      ]
      return `  <url>\n${lines.join('\n')}\n  </url>`
    })

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries,
    '</urlset>',
    ''
  ].join('\n')

  fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)
  return entries.length
}

function esc(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}

function setAttr(html, pattern, value) {
  return html.replace(pattern, (_match, before, after) => `${before}${esc(value)}${after}`)
}

function jsonLd(id, data, attributes = '') {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return `<script type="application/ld+json" id="${id}"${attributes}>${json}</script>`
}

async function render({ file, route, renderUrl, seo }) {
  let app = await renderRoute(renderUrl)

  const h1Count = (app.match(/<h1[\s>]/g) ?? []).length
  if (h1Count !== 1) {
    throw new Error(`${file}: expected exactly one <h1>, found ${h1Count}`)
  }
  if (app.includes('<!--$?-->')) {
    throw new Error(`${file}: page content was streamed instead of being inlined`)
  }

  // React извежда preload таговете преди съдържанието – мястото им е в <head>
  const hoisted = []
  app = app.replace(/^(?:<link\b[^>]*>)+/, (links) => {
    hoisted.push(links)
    return ''
  })

  let html = template
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(seo.title)}</title>`)
  html = setAttr(html, /(<meta name="description" content=")[^"]*(")/, seo.description)
  html = setAttr(html, /(<meta property="og:type" content=")[^"]*(")/, seo.ogType ?? 'website')
  if (seo.ogType === 'article' && seo.updated) {
    html = html.replace(
      /(<meta property="og:type"[^>]*>)/,
      (tag) => `${tag}\n    <meta property="article:modified_time" content="${seo.updated}" />`
    )
  }
  html = html.replace('<!-- search-verification -->', () => verificationTags)
  html = setAttr(html, /(<meta name="robots" content=")[^"]*(")/, seo.robots ?? DEFAULT_ROBOTS)
  html = setAttr(html, /(<meta property="og:title" content=")[^"]*(")/, seo.title)
  html = setAttr(html, /(<meta property="og:description" content=")[^"]*(")/, seo.description)
  html = setAttr(html, /(<meta name="twitter:title" content=")[^"]*(")/, seo.title)
  html = setAttr(html, /(<meta name="twitter:description" content=")[^"]*(")/, seo.description)

  const schemas = []
  if (route) {
    const url = getCanonicalUrl(route)
    html = setAttr(html, /(<link rel="canonical" href=")[^"]*(")/, url)
    html = setAttr(html, /(<link rel="alternate" hreflang="bg" href=")[^"]*(")/, url)
    html = setAttr(html, /(<link rel="alternate" hreflang="x-default" href=")[^"]*(")/, url)
    html = setAttr(html, /(<meta property="og:url" content=")[^"]*(")/, url)
    html = setAttr(html, /(<meta name="twitter:url" content=")[^"]*(")/, url)
    schemas.push(jsonLd('page-schema', getWebPageSchema(route), ` data-path="${route}"`))
    schemas.push(jsonLd('breadcrumb-schema', getBreadcrumbSchema(route)))
    const contentSchema = getContentSchema(route)
    if (contentSchema) {
      schemas.push(jsonLd('content-schema', contentSchema, ` data-path="${route}"`))
    }
  } else {
    // 404: без canonical/hreflang, за да не се сочи към несъществуващ URL
    html = html.replace(/\s*<link rel="canonical"[^>]*>/, '')
    html = html.replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*>/g, '')
    html = html.replace(/\s*<meta property="og:url"[^>]*>/, '')
    html = html.replace(/\s*<meta name="twitter:url"[^>]*>/, '')
  }

  if (route === '/') {
    schemas.push(jsonLd('faq-schema', getFaqSchema()))
  }

  html = html.replace('</head>', () => `    ${[...hoisted, ...schemas].join('\n    ')}\n  </head>`)
  const dataScript = DATA_ROUTES.has(route)
    ? `<script type="application/json" id="site-data">${JSON.stringify(siteData).replace(/</g, '\\u003c')}</script>`
    : ''
  html = html.replace('<div id="root"></div>', () => `${dataScript}<div id="root">${app}</div>`)

  fs.writeFileSync(path.join(dist, file), html)
}

const pages = Object.entries(routeSeo).map(([route, seo]) => ({
  file: route === '/' ? 'index.html' : `${route.slice(1)}.html`,
  route,
  renderUrl: route,
  // Страницата за осиновяване влиза в Google само когато има кучета
  seo: route === '/adopt' && siteData.dogs.length > 0 ? { ...seo, robots: DEFAULT_ROBOTS } : seo
}))

for (const page of pages) await render(page)
await render({ file: '404.html', route: null, renderUrl: '/404', seo: notFoundSeo })
const sitemapUrls = writeSitemap(pages)

fs.rmSync(ssrDir, { recursive: true, force: true })
console.log(`Prerendered ${pages.length} pages + 404.html, sitemap with ${sitemapUrls} URLs.`)
