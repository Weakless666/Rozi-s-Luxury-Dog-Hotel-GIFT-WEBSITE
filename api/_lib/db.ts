import { neon } from '@neondatabase/serverless'

type Sql = ReturnType<typeof neon<false, false>>

let client: Sql | null = null

export function getSql(): Sql {
  if (!client) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not set')
    }
    client = neon(process.env.DATABASE_URL)
  }
  return client
}

export interface PhotoRow {
  id: number
  title: string
  category: 'yard' | 'inside' | 'food'
  image_url: string
  thumb_url: string
}

export interface DogRow {
  id: number
  name: string
  breed: string
  age: string
  gender: string
  size: string
  description: string
  medical_info: string
  personality: string[]
  images: string[]
  is_adopted: boolean
  created_at: string
}

export function toPhoto(row: PhotoRow) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    imageUrl: row.image_url,
    thumbUrl: row.thumb_url,
    type: 'image' as const
  }
}

export function toDog(row: DogRow) {
  return {
    id: row.id,
    name: row.name,
    breed: row.breed,
    age: row.age,
    gender: row.gender,
    size: row.size,
    description: row.description,
    medicalInfo: row.medical_info,
    personality: row.personality,
    images: row.images,
    isAdopted: row.is_adopted,
    dateAdded: row.created_at
  }
}
