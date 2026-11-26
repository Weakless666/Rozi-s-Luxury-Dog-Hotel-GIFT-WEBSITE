import React from 'react'
import { Writable } from 'node:stream'
import { renderToPipeableStream } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import AppContent from './AppContent'

export { getStaticSiteData, setInitialSiteData } from './data/siteData'
export {
  DEFAULT_ROBOTS,
  getBreadcrumbSchema,
  getCanonicalUrl,
  getContentSchema,
  getFaqSchema,
  getWebPageSchema,
  notFoundSeo,
  routeSeo
} from './config/seo'

export function renderRoute(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    const output = new Writable({
      write(chunk, _encoding, callback) {
        chunks.push(Buffer.from(chunk))
        callback()
      },
      final(callback) {
        resolve(Buffer.concat(chunks).toString('utf8'))
        callback()
      }
    })

    const { pipe } = renderToPipeableStream(
      <React.StrictMode>
        <StaticRouter location={url}>
          <AppContent />
        </StaticRouter>
      </React.StrictMode>,
      {
        // Съдържанието трябва да е директно в HTML-а, а не да се вмъква със скрипт след зареждане
        progressiveChunkSize: Number.MAX_SAFE_INTEGER,
        onAllReady() {
          pipe(output)
        },
        onShellError: reject,
        onError: reject
      }
    )
  })
}
