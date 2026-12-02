// SEO регресионни проверки върху готовия dist/. Пуска се в края на `npm run build`
// и спира качването при грешка. Самостоятелно: `npm run test:seo`.
import fs from 'node:fs'
import path from 'node:path'

const SITE_URL = 'https://www.rozi-dog-hotel.eu'
const dist = path.resolve('dist')
const errors = []
const warnings = []

const read = (file) => fs.readFileSync(path.join(dist, file), 'utf8')
const attr = (html, pattern) => html.match(pattern)?.[1]?.replace(/&amp;/g, '&').replace(/&quot;/g, '"') ?? null

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('seo-check: dist/ is missing. Run the build first.')
  process.exit(1)
}

const htmlFiles = fs.readdirSync(dist).filter((file) => file.endsWith('.html'))
const routeFor = (file) => (file === 'index.html' ? '/' : `/${file.replace(/\.html$/, '')}`)
const knownRoutes = new Set(htmlFiles.filter((file) => file !== '404.html').map(routeFor))

const sitemap = read('sitemap.xml')
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
const sitemapPages = new Set(sitemapUrls.filter((url) => !/\.(jpe?g|png|webp)$/i.test(url)))

const titles = new Map()
const descriptions = new Map()

for (const file of htmlFiles) {
  const html = read(file)
  const route = routeFor(file)
  const fail = (message) => errors.push(`${route}: ${message}`)
  const warn = (message) => warnings.push(`${route}: ${message}`)

  const robots = attr(html, /<meta name="robots" content="([^"]*)"/) ?? ''
  const isNoindex = robots.includes('noindex')
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/)
  const title = attr(html, /<title>([^<]*)<\/title>/)
  const description = attr(html, /<meta name="description" content="([^"]*)"/)

  if (!/<html lang="bg">/.test(html)) fail('missing <html lang="bg">')
  if (/<meta name="keywords"/.test(html)) fail('obsolete meta keywords tag')
  if (!title) fail('missing <title>')
  if (!description) fail('missing meta description')
  if (!robots) fail('missing meta robots')

  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length
  if (h1Count !== 1) fail(`expected one <h1>, found ${h1Count}`)
  if (html.includes('<!--$?-->')) fail('content is streamed instead of rendered into the HTML')

  for (const match of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(match[1])
    } catch {
      fail('invalid JSON-LD')
    }
  }

  for (const match of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(match[0])) fail(`image without alt: ${match[0].slice(0, 80)}`)
  }

  for (const match of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)) {
    const target = match[1].replace(/\/$/, '') || '/'
    const isFile = /\.[a-z0-9]+$/i.test(target) && fs.existsSync(path.join(dist, target))
    if (!knownRoutes.has(target) && !isFile) fail(`broken internal link to ${match[1]}`)
  }

  if (file === '404.html') {
    if (!isNoindex) fail('404 page must be noindex')
    if (canonical) fail('404 page must not have a canonical URL')
    continue
  }

  const expectedUrl = `${SITE_URL}${route}`
  if (canonical !== expectedUrl) fail(`canonical is ${canonical}, expected ${expectedUrl}`)
  if (attr(html, /<meta property="og:url" content="([^"]*)"/) !== expectedUrl) fail('og:url does not match canonical')
  if (!html.includes('id="breadcrumb-schema"')) fail('missing BreadcrumbList')

  if (route === '/admin') {
    if (!isNoindex) fail('admin must be noindex')
    if (sitemapPages.has(expectedUrl)) fail('admin must not be in the sitemap')
    continue
  }

  if (isNoindex && sitemapPages.has(expectedUrl)) fail('noindex page is listed in the sitemap')
  if (!isNoindex && !sitemapPages.has(expectedUrl)) fail('indexable page is missing from the sitemap')

  if (!isNoindex) {
    if (titles.has(title)) fail(`duplicate title with ${titles.get(title)}`)
    if (descriptions.has(description)) fail(`duplicate description with ${descriptions.get(description)}`)
    titles.set(title, route)
    descriptions.set(description, route)
    if (title && (title.length < 20 || title.length > 65)) warn(`title is ${title.length} characters`)
    if (description && (description.length < 70 || description.length > 170)) warn(`description is ${description.length} characters`)

    const body = html.slice(html.indexOf('<div id="root">'))
    const words = body.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
    if (words < 150) fail(`only ${words} words in the prerendered HTML`)
  }
}

for (const url of sitemapPages) {
  if (!url.startsWith(`${SITE_URL}/`)) errors.push(`sitemap: ${url} is not on ${SITE_URL}`)
  if (!knownRoutes.has(url.slice(SITE_URL.length) || '/')) errors.push(`sitemap: ${url} has no page`)
}

const robotsTxt = read('robots.txt')
if (!robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) errors.push('robots.txt: missing Sitemap line')
if (/^Disallow:\s*\/\s*$/m.test(robotsTxt)) errors.push('robots.txt: blocks the whole site')

for (const warning of warnings) console.warn(`seo-check warning: ${warning}`)
if (errors.length > 0) {
  for (const error of errors) console.error(`seo-check error: ${error}`)
  console.error(`seo-check: ${errors.length} error(s) in ${htmlFiles.length} pages.`)
  process.exit(1)
}
console.log(`seo-check: ${htmlFiles.length} pages and ${sitemapPages.size} sitemap URLs passed (${warnings.length} warnings).`)
