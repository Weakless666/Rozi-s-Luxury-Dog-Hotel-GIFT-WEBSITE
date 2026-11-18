import type { GalleryImage } from '../../data/galleryData'
import type { AdoptDog } from '../../data/siteData'

export class AdminAuthError extends Error {}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  })
  const data = await response.json().catch(() => null)

  if (response.status === 401 && path !== '/api/admin/session') {
    throw new AdminAuthError(data?.error ?? 'Моля, влезте отново.')
  }
  if (!response.ok) {
    throw new Error(data?.error ?? 'Нещо се обърка. Опитайте отново.')
  }
  return data as T
}

export type DogInput = Omit<AdoptDog, 'id' | 'dateAdded'>

export const adminApi = {
  getSession: () => request<{ authenticated: boolean; configured: boolean }>('/api/admin/session'),
  login: (password: string) => request('/api/admin/session', 'POST', { password }),
  logout: () => request('/api/admin/session', 'DELETE'),

  getPhotos: () => request<{ photos: GalleryImage[] }>('/api/admin/photos'),
  createPhoto: (photo: Pick<GalleryImage, 'title' | 'category' | 'imageUrl' | 'thumbUrl'>) =>
    request<{ photo: GalleryImage }>('/api/admin/photos', 'POST', photo),
  updatePhoto: (id: number, changes: Partial<Pick<GalleryImage, 'title' | 'category'>>) =>
    request<{ photo: GalleryImage }>('/api/admin/photos', 'PATCH', { id, ...changes }),
  reorderPhotos: (ids: number[]) => request('/api/admin/photos', 'PUT', { ids }),
  deletePhoto: (id: number) => request(`/api/admin/photos?id=${id}`, 'DELETE'),

  getDogs: () => request<{ dogs: AdoptDog[] }>('/api/admin/dogs'),
  createDog: (dog: DogInput) => request<{ dog: AdoptDog }>('/api/admin/dogs', 'POST', dog),
  updateDog: (id: number, dog: DogInput) => request<{ dog: AdoptDog }>('/api/admin/dogs', 'PATCH', { id, ...dog }),
  deleteDog: (id: number) => request(`/api/admin/dogs?id=${id}`, 'DELETE')
}

async function resizeToJpeg(file: File, maxSize: number, quality: number): Promise<Blob> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`„${file.name}“ не може да се отвори. Изберете снимка във формат JPG или PNG.`)
  }

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Браузърът не може да обработи снимката.')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Браузърът не може да обработи снимката.'))),
      'image/jpeg',
      quality
    )
  })
}

async function uploadJpeg(folder: 'gallery' | 'dogs', name: string, blob: Blob): Promise<string> {
  const { upload } = await import('@vercel/blob/client')
  const result = await upload(`${folder}/${name}.jpg`, blob, {
    access: 'public',
    contentType: 'image/jpeg',
    handleUploadUrl: '/api/admin/upload'
  })
  return result.url
}

/** Смалява снимката в браузъра, за да се качва бързо и от телефон. */
export async function uploadGalleryImage(file: File) {
  const [full, thumb] = await Promise.all([
    resizeToJpeg(file, 2048, 0.85),
    resizeToJpeg(file, 640, 0.76)
  ])
  const name = crypto.randomUUID()
  const [imageUrl, thumbUrl] = await Promise.all([
    uploadJpeg('gallery', name, full),
    uploadJpeg('gallery', `${name}-thumb`, thumb)
  ])
  return { imageUrl, thumbUrl }
}

export async function uploadDogImage(file: File): Promise<string> {
  return uploadJpeg('dogs', crypto.randomUUID(), await resizeToJpeg(file, 2048, 0.85))
}
