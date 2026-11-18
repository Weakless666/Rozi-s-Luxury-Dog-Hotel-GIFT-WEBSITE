import { useEffect, useState, type ChangeEvent } from 'react'
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from 'lucide-react'
import { galleryCategories, type GalleryCategoryId, type GalleryImage } from '../../data/galleryData'
import { adminApi, uploadGalleryImage } from './adminApi'

type PhotoCategory = GalleryImage['category']

const photoCategories = galleryCategories.filter(
  (category): category is { id: PhotoCategory; name: string } => category.id !== 'all'
)

interface GalleryManagerProps {
  onError: (error: unknown) => void
}

const GalleryManager = ({ onError }: GalleryManagerProps) => {
  const [photos, setPhotos] = useState<GalleryImage[] | null>(null)
  const [filter, setFilter] = useState<GalleryCategoryId>('all')
  const [uploadCategory, setUploadCategory] = useState<PhotoCategory>('yard')
  const [uploadTitle, setUploadTitle] = useState('')
  const [progress, setProgress] = useState<string | null>(null)

  useEffect(() => {
    adminApi.getPhotos().then((data) => setPhotos(data.photos)).catch(onError)
  }, [onError])

  const visiblePhotos = (photos ?? []).filter((photo) => filter === 'all' || photo.category === filter)

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    const categoryName = photoCategories.find((category) => category.id === uploadCategory)?.name ?? ''
    try {
      for (const [index, file] of files.entries()) {
        setProgress(`Качване на снимка ${index + 1} от ${files.length}...`)
        const urls = await uploadGalleryImage(file)
        const { photo } = await adminApi.createPhoto({
          title: uploadTitle.trim() || categoryName,
          category: uploadCategory,
          ...urls
        })
        setPhotos((current) => [photo, ...(current ?? [])])
      }
      setUploadTitle('')
    } catch (error) {
      onError(error)
    } finally {
      setProgress(null)
    }
  }

  const updatePhoto = async (photo: GalleryImage, changes: Partial<Pick<GalleryImage, 'title' | 'category'>>) => {
    try {
      const { photo: updated } = await adminApi.updatePhoto(photo.id, changes)
      setPhotos((current) => (current ?? []).map((item) => (item.id === updated.id ? updated : item)))
    } catch (error) {
      onError(error)
    }
  }

  const movePhoto = async (photo: GalleryImage, direction: -1 | 1) => {
    if (!photos) return
    const neighbour = visiblePhotos[visiblePhotos.indexOf(photo) + direction]
    if (!neighbour) return

    const next = [...photos]
    next[photos.indexOf(photo)] = neighbour
    next[photos.indexOf(neighbour)] = photo
    setPhotos(next)
    try {
      await adminApi.reorderPhotos(next.map((item) => item.id))
    } catch (error) {
      setPhotos(photos)
      onError(error)
    }
  }

  const deletePhoto = async (photo: GalleryImage) => {
    if (!window.confirm(`Да изтрия ли снимката „${photo.title}“?`)) return
    try {
      await adminApi.deletePhoto(photo.id)
      setPhotos((current) => (current ?? []).filter((item) => item.id !== photo.id))
    } catch (error) {
      onError(error)
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl shadow-md p-5" aria-labelledby="upload-heading">
        <h2 id="upload-heading" className="text-xl font-semibold text-gray-800 mb-4">Добавете снимки</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Секция
            <select
              value={uploadCategory}
              onChange={(event) => setUploadCategory(event.target.value as PhotoCategory)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base bg-white"
            >
              {photoCategories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Заглавие (по желание)
            <input
              value={uploadTitle}
              onChange={(event) => setUploadTitle(event.target.value)}
              maxLength={120}
              placeholder="Например: Игри в двора"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base"
            />
          </label>
        </div>
        <label
          className={`btn-primary inline-flex w-full sm:w-auto items-center justify-center gap-2 ${
            progress ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
          }`}
        >
          <ImagePlus className="w-5 h-5" aria-hidden="true" />
          <span>{progress ?? 'Изберете снимки'}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={Boolean(progress)}
            onChange={handleFiles}
            className="sr-only"
          />
        </label>
      </section>

      <section aria-labelledby="photos-heading">
        <h2 id="photos-heading" className="text-xl font-semibold text-gray-800 mb-3">
          Снимки в галерията{photos ? ` (${visiblePhotos.length})` : ''}
        </h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {galleryCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={filter === category.id}
              onClick={() => setFilter(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                filter === category.id ? 'bg-luxury-purple text-white' : 'bg-white text-gray-700 shadow-sm'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {!photos && <p className="text-gray-600">Зареждане...</p>}
        {photos && visiblePhotos.length === 0 && <p className="text-gray-600">Няма снимки в тази секция.</p>}

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visiblePhotos.map((photo, index) => (
            <li key={photo.id} className="bg-white rounded-2xl shadow-md overflow-hidden">
              <img src={photo.thumbUrl} alt={photo.title} loading="lazy" className="w-full h-52 object-cover" />
              <div className="p-3 space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Заглавие
                  <input
                    key={photo.title}
                    defaultValue={photo.title}
                    maxLength={120}
                    onBlur={(event) => {
                      const title = event.target.value.trim()
                      if (title && title !== photo.title) updatePhoto(photo, { title })
                    }}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-base"
                  />
                </label>
                <label className="block text-sm font-medium text-gray-700">
                  Секция
                  <select
                    value={photo.category}
                    onChange={(event) => updatePhoto(photo, { category: event.target.value as PhotoCategory })}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-base bg-white"
                  >
                    {photoCategories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => movePhoto(photo, -1)}
                    aria-label={`Премести „${photo.title}“ по-напред`}
                    className="p-3 rounded-lg bg-gray-100 text-gray-700 disabled:opacity-40"
                  >
                    <ArrowUp className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === visiblePhotos.length - 1}
                    onClick={() => movePhoto(photo, 1)}
                    aria-label={`Премести „${photo.title}“ по-назад`}
                    className="p-3 rounded-lg bg-gray-100 text-gray-700 disabled:opacity-40"
                  >
                    <ArrowDown className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePhoto(photo)}
                    className="ml-auto inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-red-50 text-red-700 font-medium"
                  >
                    <Trash2 className="w-5 h-5" aria-hidden="true" />
                    Изтрий
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default GalleryManager
