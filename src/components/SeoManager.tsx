import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import {
  DEFAULT_ROBOTS,
  getBreadcrumbSchema,
  getCanonicalUrl,
  getPageSeo,
  normalizePath,
  routeSeo
} from '../config/seo'

function setMetaTag(name: string, content: string, isProperty = false) {
  const attribute = isProperty ? 'property' : 'name'
  let element = document.querySelector(`meta[${attribute}="${name}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, name)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function setLink(selector: string, attributes: Record<string, string>, href: string | null) {
  let element = document.querySelector(selector)

  if (!href) {
    element?.remove()
    return
  }

  if (!element) {
    element = document.createElement('link')
    Object.entries(attributes).forEach(([key, value]) => element!.setAttribute(key, value))
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

const SeoManager = () => {
  const { pathname } = useLocation()
  const isInitialPage = useRef(true)

  useEffect(() => {
    const path = normalizePath(pathname)
    const seo = getPageSeo(path)
    const canonicalUrl = path in routeSeo ? getCanonicalUrl(path) : null

    document.title = seo.title
    setMetaTag('description', seo.description)
    setMetaTag('og:type', seo.ogType ?? 'website', true)
    // При първо зареждане важи стойността от готовия HTML (/adopt зависи от кучетата при build)
    if (!isInitialPage.current) {
      setMetaTag('robots', seo.robots ?? DEFAULT_ROBOTS)
    }
    isInitialPage.current = false
    setMetaTag('og:title', seo.title, true)
    setMetaTag('og:description', seo.description, true)
    setMetaTag('twitter:title', seo.title)
    setMetaTag('twitter:description', seo.description)
    if (canonicalUrl) {
      setMetaTag('og:url', canonicalUrl, true)
      setMetaTag('twitter:url', canonicalUrl)
    }
    setLink('link[rel="canonical"]', { rel: 'canonical' }, canonicalUrl)
    setLink('link[rel="alternate"][hreflang="bg"]', { rel: 'alternate', hreflang: 'bg' }, canonicalUrl)
    setLink('link[rel="alternate"][hreflang="x-default"]', { rel: 'alternate', hreflang: 'x-default' }, canonicalUrl)

    let script = document.getElementById('breadcrumb-schema')
    if (!canonicalUrl) {
      script?.remove()
    } else {
      if (!script) {
        script = document.createElement('script')
        script.id = 'breadcrumb-schema'
        script.setAttribute('type', 'application/ld+json')
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(getBreadcrumbSchema(path))
    }

    // Схемите от готовия HTML важат само за страницата, с която е зареден сайтът
    for (const id of ['page-schema', 'content-schema']) {
      const schema = document.getElementById(id)
      if (schema?.dataset.path !== path) {
        schema?.remove()
      }
    }
    if (path !== '/') {
      document.getElementById('faq-schema')?.remove()
    }
  }, [pathname])

  return null
}

export default SeoManager
