export type GalleryCategoryId = 'all' | 'yard' | 'inside' | 'food'

export interface GalleryImage {
  id: number
  title: string
  description?: string
  category: Exclude<GalleryCategoryId, 'all'>
  imageUrl: string
  thumbUrl: string
  type: 'image'
}

export const galleryCategories: {
  id: GalleryCategoryId
  name: string
}[] = [
  { id: 'all', name: 'Всички' },
  { id: 'yard', name: 'Двор' },
  { id: 'inside', name: 'Вътре в хотела' },
  { id: 'food', name: 'Храна' }
]

/**
 * Първоначалните снимки. Галерията се управлява от /admin; този списък се ползва
 * само за първото зареждане на базата и ако тя е временно недостъпна при build.
 */
const staticGalleryImages: Omit<GalleryImage, 'thumbUrl'>[] = [
  // Двор (yard-01 … yard-07)
  { id: 1, title: 'Социализация в двора', category: 'yard', type: 'image', imageUrl: '/images/yard-01.jpg' },
  { id: 2, title: 'Весел момент на тревата', category: 'yard', type: 'image', imageUrl: '/images/yard-02.jpg' },
  { id: 3, title: 'Игри между гости', category: 'yard', type: 'image', imageUrl: '/images/yard-03.jpg' },
  { id: 4, title: 'Охлаждане в басейна', category: 'yard', type: 'image', imageUrl: '/images/yard-04.jpg' },
  { id: 5, title: 'Гости на терасата', category: 'yard', type: 'image', imageUrl: '/images/yard-05.jpg' },
  { id: 27, title: 'Игри с топка', category: 'yard', type: 'image', imageUrl: '/images/yard-06.jpg' },
  { id: 28, title: 'Радостни моменти в двора', category: 'yard', type: 'image', imageUrl: '/images/yard-07.jpg' },

  // Храна (food-01 … food-05)
  { id: 23, title: 'Балансирано меню', category: 'food', type: 'image', imageUrl: '/images/food-01.jpg' },
  { id: 24, title: 'Свежа и питателна храна', category: 'food', type: 'image', imageUrl: '/images/food-02.jpg' },
  { id: 25, title: 'Приготвяне на храна', category: 'food', type: 'image', imageUrl: '/images/food-03.jpg' },
  { id: 26, title: 'Разнообразно меню', category: 'food', type: 'image', imageUrl: '/images/food-04.jpg' },
  { id: 29, title: 'Качествени продукти', category: 'food', type: 'image', imageUrl: '/images/food-05.jpg' },

  // Вътре в хотела — показват се последни при „Всички“; inside-02/03 са най-отзад
  { id: 6, title: 'Луксозни стаи за гости', category: 'inside', type: 'image', imageUrl: '/images/inside-01.jpg' },
  { id: 9, title: 'Уютна стая за почивка', category: 'inside', type: 'image', imageUrl: '/images/inside-04.jpg' },
  { id: 10, title: 'Детайли от стаята', category: 'inside', type: 'image', imageUrl: '/images/inside-05.jpg' },
  { id: 11, title: 'Любопитен поглед от стаята', category: 'inside', type: 'image', imageUrl: '/images/inside-06.jpg' },
  { id: 12, title: 'Добре дошли в стаята', category: 'inside', type: 'image', imageUrl: '/images/inside-07.jpg' },
  { id: 13, title: 'Спокоен сън', category: 'inside', type: 'image', imageUrl: '/images/inside-08.jpg' },
  { id: 14, title: 'Щастлив гост', category: 'inside', type: 'image', imageUrl: '/images/inside-09.jpg' },
  { id: 15, title: 'Релакс на дивана', category: 'inside', type: 'image', imageUrl: '/images/inside-10.jpg' },
  { id: 16, title: 'Уют и топлина', category: 'inside', type: 'image', imageUrl: '/images/inside-11.jpg' },
  { id: 17, title: 'Усмивка в хотела', category: 'inside', type: 'image', imageUrl: '/images/inside-12.jpg' },
  { id: 18, title: 'Наш любим гост', category: 'inside', type: 'image', imageUrl: '/images/inside-13.jpg' },
  { id: 19, title: 'Комфорт и грижа', category: 'inside', type: 'image', imageUrl: '/images/inside-14.jpg' },
  { id: 20, title: 'Време за храна', category: 'inside', type: 'image', imageUrl: '/images/inside-15.jpg' },
  { id: 21, title: 'Свежа и чиста грижа', category: 'inside', type: 'image', imageUrl: '/images/inside-16.jpg' },
  { id: 22, title: 'Весел момент в хотела', category: 'inside', type: 'image', imageUrl: '/images/inside-17.jpg' },
  { id: 7, title: 'Модерен интериор', category: 'inside', type: 'image', imageUrl: '/images/inside-02.jpg' },
  { id: 8, title: 'Зона за релакс', category: 'inside', type: 'image', imageUrl: '/images/inside-03.jpg' }
]

/** Умалено копие за мрежата; ако го няма (нова снимка), onError показва оригинала. */
export function getThumbUrl(imageUrl: string): string {
  return imageUrl.replace('/images/', '/images/thumbs/')
}

export function getStaticGalleryPhotos(): GalleryImage[] {
  return staticGalleryImages.map((image) => ({ ...image, thumbUrl: getThumbUrl(image.imageUrl) }))
}

const galleryCategoryOrder: Record<Exclude<GalleryCategoryId, 'all'>, number> = {
  yard: 0,
  food: 1,
  inside: 2
}

export function getFilteredGalleryImages(category: GalleryCategoryId, images: GalleryImage[]): GalleryImage[] {
  const seen = new Set<string>()

  const filtered = images.filter((img) => {
    if (category !== 'all' && img.category !== category) return false
    if (seen.has(img.imageUrl)) return false
    seen.add(img.imageUrl)
    return true
  })

  if (category === 'all') {
    return [...filtered].sort((a, b) => galleryCategoryOrder[a.category] - galleryCategoryOrder[b.category])
  }

  return filtered
}
