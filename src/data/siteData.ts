import { useEffect, useState } from 'react'
import { getStaticGalleryPhotos, type GalleryImage } from './galleryData'

export interface AdoptDog {
  id: number
  name: string
  breed: string
  age: string
  gender: string
  size: string
  description: string
  medicalInfo: string
  personality: string[]
  images: string[]
  isAdopted: boolean
  dateAdded: string
}

export interface SiteData {
  photos: GalleryImage[]
  dogs: AdoptDog[]
}

export function getStaticSiteData(): SiteData {
  return { photos: getStaticGalleryPhotos(), dogs: [] }
}

let cachedData: SiteData | null = null

/** Данните, с които се рендира страницата при build. */
export function setInitialSiteData(data: SiteData) {
  cachedData = data
}

function readInitialSiteData(): SiteData | null {
  if (cachedData || typeof document === 'undefined') return cachedData

  const script = document.getElementById('site-data')
  if (script?.textContent) {
    cachedData = JSON.parse(script.textContent) as SiteData
  }
  return cachedData
}

/** Връща данните от готовия HTML и веднага ги обновява, за да се виждат новите снимки. */
export function useSiteData(): SiteData | null {
  const [data, setData] = useState<SiteData | null>(readInitialSiteData)

  useEffect(() => {
    let isActive = true

    fetch('/api/site-data')
      .then((response) => {
        if (!response.ok) throw new Error(`Site data request failed: ${response.status}`)
        return response.json() as Promise<SiteData>
      })
      .catch(() => cachedData ?? getStaticSiteData())
      .then((fresh) => {
        cachedData = fresh
        if (isActive) setData(fresh)
      })

    return () => {
      isActive = false
    }
  }, [])

  return data
}
