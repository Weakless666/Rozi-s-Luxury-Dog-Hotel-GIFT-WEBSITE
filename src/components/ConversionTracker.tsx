import { useEffect } from 'react'
import { track } from '@vercel/analytics'

// Кои кликове са „конверсия“ – виждат се във Vercel → Analytics → Events
function getConversion(href: string): string | null {
  if (href.startsWith('tel:')) return 'Phone Click'
  if (href.startsWith('mailto:')) return 'Email Click'
  if (href.includes('instagram.com')) return 'Instagram Click'
  if (href.includes('facebook.com')) return 'Facebook Click'
  if (href.includes('google.com/maps')) return 'Map Click'
  return null
}

/**
 * Едно прихващане на ниво документ, затова всеки клик се брои веднъж, без значение
 * в кой компонент е връзката. Не държи състояние, така че не пречи на закачането на готовия HTML.
 */
const ConversionTracker = () => {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]')
      const href = link?.getAttribute('href')
      const name = href ? getConversion(href) : null
      if (name) {
        track(name, { page: window.location.pathname })
      }
    }

    document.addEventListener('click', handleClick, { capture: true })
    return () => document.removeEventListener('click', handleClick, { capture: true })
  }, [])

  return null
}

export default ConversionTracker
