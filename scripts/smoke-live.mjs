// Проверка на живия сайт след качване: `npm run test:live` (или с друг адрес: `npm run test:live -- https://...`).
// Не променя нищо – само чете.
const SITE = (process.argv[2] ?? 'https://www.rozi-dog-hotel.eu').replace(/\/$/, '')
const APEX = SITE.replace('://www.', '://')
const errors = []
const warnings = []
const ok = []

const get = (url, redirect = 'manual') => fetch(url, { redirect, headers: { 'User-Agent': 'rozi-seo-smoke-test' } })

async function check(name, fn) {
  try {
    const result = await fn()
    if (result === true) ok.push(name)
    else if (typeof result === 'string' && result.startsWith('warn:')) warnings.push(`${name}: ${result.slice(5)}`)
    else errors.push(`${name}: ${result}`)
  } catch (error) {
    errors.push(`${name}: ${error.message}`)
  }
}

const sitemapResponse = await get(`${SITE}/sitemap.xml`)
const sitemap = await sitemapResponse.text()
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.(jpe?g|png|webp)$/i.test(u))

await check('sitemap.xml', () => sitemapResponse.status === 200 && pages.length > 0 || `status ${sitemapResponse.status}, ${pages.length} URLs`)
await check('robots.txt', async () => {
  const text = await (await get(`${SITE}/robots.txt`)).text()
  return text.includes(`Sitemap: ${SITE}/sitemap.xml`) && !/^Disallow:\s*\/\s*$/m.test(text) || 'missing Sitemap line or blocks the site'
})

for (const url of pages) {
  await check(url.replace(SITE, '') || '/', async () => {
    const response = await get(url)
    if (response.status !== 200) return `status ${response.status}`
    const html = await response.text()
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
    if (canonical !== url) return `canonical ${canonical}`
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) return 'page is noindex'
    if (response.headers.get('x-robots-tag')?.includes('noindex')) return 'X-Robots-Tag noindex'
    return true
  })
}

await check('missing page returns 404', async () => {
  const response = await get(`${SITE}/smoke-test-${Date.now()}`)
  return response.status === 404 || `status ${response.status}`
})
await check('/admin is noindex', async () => {
  const response = await get(`${SITE}/admin`)
  return response.headers.get('x-robots-tag')?.includes('noindex') || 'missing X-Robots-Tag'
})
await check('http → https', async () => {
  const response = await get(SITE.replace('https://', 'http://') + '/')
  return [301, 308].includes(response.status) && response.headers.get('location')?.startsWith('https://') || `status ${response.status}`
})
if (APEX !== SITE) {
  await check('apex → www', async () => {
    const response = await get(`${APEX}/`)
    const location = response.headers.get('location') ?? ''
    if (!location.startsWith(SITE)) return `redirects to ${location || 'nothing'} (${response.status})`
    return [301, 308].includes(response.status) || `warn:temporary redirect ${response.status}, should be 308`
  })
}

for (const warning of warnings) console.warn(`warning: ${warning}`)
for (const error of errors) console.error(`error: ${error}`)
console.log(`smoke-live: ${ok.length} passed, ${warnings.length} warnings, ${errors.length} failed (${SITE})`)
process.exit(errors.length ? 1 : 0)
