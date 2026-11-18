import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react'
import type { AdoptDog } from '../../data/siteData'
import { adminApi, uploadDogImage, type DogInput } from './adminApi'

const MAX_DOG_IMAGES = 6

interface DogForm extends Omit<DogInput, 'personality'> {
  personality: string
}

const emptyForm: DogForm = {
  name: '',
  breed: '',
  age: '',
  gender: 'Женско',
  size: 'Среден',
  description: '',
  medicalInfo: '',
  personality: '',
  images: [],
  isAdopted: false
}

const textFields: { key: 'name' | 'breed' | 'age'; label: string; required?: boolean }[] = [
  { key: 'name', label: 'Име', required: true },
  { key: 'breed', label: 'Порода' },
  { key: 'age', label: 'Възраст' }
]

const inputClass = 'mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base bg-white'

interface DogsManagerProps {
  onError: (error: unknown) => void
}

const DogsManager = ({ onError }: DogsManagerProps) => {
  const [dogs, setDogs] = useState<AdoptDog[] | null>(null)
  const [form, setForm] = useState<DogForm | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    adminApi.getDogs().then((data) => setDogs(data.dogs)).catch(onError)
  }, [onError])

  const updateForm = (changes: Partial<DogForm>) => {
    setForm((current) => (current ? { ...current, ...changes } : current))
  }

  const openForm = (dog?: AdoptDog) => {
    setEditingId(dog?.id ?? null)
    setForm(dog ? { ...dog, personality: dog.personality.join(', ') } : emptyForm)
  }

  const handleImages = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!form || files.length === 0) return

    setIsBusy(true)
    try {
      const allowed = files.slice(0, MAX_DOG_IMAGES - form.images.length)
      const uploaded = await Promise.all(allowed.map(uploadDogImage))
      updateForm({ images: [...form.images, ...uploaded] })
    } catch (error) {
      onError(error)
    } finally {
      setIsBusy(false)
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!form) return

    const dog: DogInput = {
      name: form.name,
      breed: form.breed,
      age: form.age,
      gender: form.gender,
      size: form.size,
      description: form.description,
      medicalInfo: form.medicalInfo,
      images: form.images,
      isAdopted: form.isAdopted,
      personality: form.personality.split(',').map((trait) => trait.trim()).filter(Boolean)
    }

    setIsBusy(true)
    try {
      if (editingId === null) {
        const { dog: created } = await adminApi.createDog(dog)
        setDogs((current) => [created, ...(current ?? [])])
      } else {
        const { dog: updated } = await adminApi.updateDog(editingId, dog)
        setDogs((current) => (current ?? []).map((item) => (item.id === updated.id ? updated : item)))
      }
      setForm(null)
    } catch (error) {
      onError(error)
    } finally {
      setIsBusy(false)
    }
  }

  const deleteDog = async (dog: AdoptDog) => {
    if (!window.confirm(`Да изтрия ли ${dog.name} и всичките снимки?`)) return
    try {
      await adminApi.deleteDog(dog.id)
      setDogs((current) => (current ?? []).filter((item) => item.id !== dog.id))
    } catch (error) {
      onError(error)
    }
  }

  if (form) {
    return (
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md p-5 space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">
          {editingId === null ? 'Ново куче' : `Редакция: ${form.name}`}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {textFields.map((field) => (
            <label key={field.key} className="block text-sm font-medium text-gray-700">
              {field.label}
              <input
                required={field.required}
                maxLength={120}
                value={form[field.key]}
                onChange={(event) => updateForm({ [field.key]: event.target.value })}
                className={inputClass}
              />
            </label>
          ))}
          <label className="block text-sm font-medium text-gray-700">
            Пол
            <select value={form.gender} onChange={(event) => updateForm({ gender: event.target.value })} className={inputClass}>
              <option>Женско</option>
              <option>Мъжко</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Размер
            <select value={form.size} onChange={(event) => updateForm({ size: event.target.value })} className={inputClass}>
              <option>Малък</option>
              <option>Среден</option>
              <option>Голям</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Характер (разделен със запетаи)
            <input
              value={form.personality}
              placeholder="Игриво, гальовно, спокойно"
              onChange={(event) => updateForm({ personality: event.target.value })}
              className={inputClass}
            />
          </label>
        </div>

        <label className="block text-sm font-medium text-gray-700">
          Описание
          <textarea
            rows={4}
            maxLength={3000}
            value={form.description}
            onChange={(event) => updateForm({ description: event.target.value })}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Медицинска информация
          <textarea
            rows={3}
            maxLength={3000}
            value={form.medicalInfo}
            onChange={(event) => updateForm({ medicalInfo: event.target.value })}
            className={inputClass}
          />
        </label>

        <fieldset>
          <legend className="text-sm font-medium text-gray-700 mb-2">
            Снимки ({form.images.length} от {MAX_DOG_IMAGES}). Първата е главната.
          </legend>
          <ul className="grid grid-cols-3 gap-3 mb-3">
            {form.images.map((image) => (
              <li key={image} className="relative">
                <img src={image} alt="" className="w-full h-24 object-cover rounded-lg" />
                <button
                  type="button"
                  onClick={() => updateForm({ images: form.images.filter((item) => item !== image) })}
                  aria-label="Премахни снимката"
                  className="absolute top-1 right-1 p-1.5 rounded-full bg-white/90 text-red-700"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {form.images.length < MAX_DOG_IMAGES && (
            <label className={`btn-secondary inline-flex items-center gap-2 ${isBusy ? 'opacity-60 pointer-events-none' : 'cursor-pointer'}`}>
              <ImagePlus className="w-5 h-5" aria-hidden="true" />
              <span>{isBusy ? 'Качване...' : 'Добавете снимки'}</span>
              <input type="file" accept="image/*" multiple disabled={isBusy} onChange={handleImages} className="sr-only" />
            </label>
          )}
        </fieldset>

        <label className="flex items-center gap-3 text-base text-gray-700">
          <input
            type="checkbox"
            checked={form.isAdopted}
            onChange={(event) => updateForm({ isAdopted: event.target.checked })}
            className="w-5 h-5"
          />
          Вече е осиновено (скрива се от сайта)
        </label>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isBusy || form.images.length === 0} className="btn-primary disabled:opacity-50">
            Запази
          </button>
          <button type="button" onClick={() => setForm(null)} className="btn-secondary">
            Отказ
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="space-y-4">
      <button type="button" onClick={() => openForm()} className="btn-primary inline-flex items-center gap-2">
        <Plus className="w-5 h-5" aria-hidden="true" />
        Добавете куче
      </button>

      {!dogs && <p className="text-gray-600">Зареждане...</p>}
      {dogs?.length === 0 && <p className="text-gray-600">Все още няма добавени кучета.</p>}

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {dogs?.map((dog) => (
          <li key={dog.id} className="bg-white rounded-2xl shadow-md overflow-hidden">
            <img src={dog.images[0]} alt={dog.name} loading="lazy" className="w-full h-52 object-cover" />
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-800">{dog.name}</h3>
              <p className="text-sm text-gray-600 mb-3">
                {dog.isAdopted ? 'Осиновено – не се показва на сайта' : 'Показва се на сайта'}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openForm(dog)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-gray-100 text-gray-700 font-medium"
                >
                  <Pencil className="w-5 h-5" aria-hidden="true" />
                  Редактирай
                </button>
                <button
                  type="button"
                  onClick={() => deleteDog(dog)}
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
    </div>
  )
}

export default DogsManager
