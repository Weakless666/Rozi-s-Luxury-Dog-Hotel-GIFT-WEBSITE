import { z } from 'zod'
import { requireAdmin } from '../_lib/auth.js'
import { getSql, toDog, type DogRow } from '../_lib/db.js'
import { deleteBlobs, isBlobUrl, json, jsonError, readJson } from '../_lib/http.js'

const shortText = z.string().trim().max(120)
const longText = z.string().trim().max(3000)
const id = z.number().int().positive()

const dogSchema = z.object({
  name: z.string().trim().min(1).max(120),
  breed: shortText,
  age: shortText,
  gender: shortText,
  size: shortText,
  description: longText,
  medicalInfo: longText,
  personality: z.array(z.string().trim().min(1).max(60)).max(12),
  images: z.array(z.string().max(500).refine(isBlobUrl)).min(1).max(6),
  isAdopted: z.boolean()
})

export async function GET(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const rows = (await getSql()`SELECT * FROM adopt_dogs ORDER BY created_at DESC, id DESC`) as DogRow[]
  return json({ dogs: rows.map(toDog) })
}

export async function POST(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const parsed = dogSchema.safeParse(await readJson(request))
  if (!parsed.success) return jsonError('Попълнете име и добавете поне една снимка.', 400)

  const dog = parsed.data
  const rows = (await getSql()`
    INSERT INTO adopt_dogs (name, breed, age, gender, size, description, medical_info, personality, images, is_adopted)
    VALUES (
      ${dog.name}, ${dog.breed}, ${dog.age}, ${dog.gender}, ${dog.size}, ${dog.description},
      ${dog.medicalInfo}, ${dog.personality}::text[], ${dog.images}::text[], ${dog.isAdopted}
    )
    RETURNING *
  `) as DogRow[]
  return json({ dog: toDog(rows[0]) }, 201)
}

export async function PATCH(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const parsed = dogSchema.extend({ id }).safeParse(await readJson(request))
  if (!parsed.success) return jsonError('Попълнете име и добавете поне една снимка.', 400)

  const dog = parsed.data
  const sql = getSql()
  const existing = (await sql`SELECT images FROM adopt_dogs WHERE id = ${dog.id}`) as Pick<DogRow, 'images'>[]
  if (existing.length === 0) return jsonError('Кучето не е намерено.', 404)

  const rows = (await sql`
    UPDATE adopt_dogs
    SET name = ${dog.name}, breed = ${dog.breed}, age = ${dog.age}, gender = ${dog.gender},
        size = ${dog.size}, description = ${dog.description}, medical_info = ${dog.medicalInfo},
        personality = ${dog.personality}::text[], images = ${dog.images}::text[], is_adopted = ${dog.isAdopted}
    WHERE id = ${dog.id}
    RETURNING *
  `) as DogRow[]

  await deleteBlobs(existing[0].images.filter((url) => !dog.images.includes(url)))
  return json({ dog: toDog(rows[0]) })
}

export async function DELETE(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const parsed = id.safeParse(Number(new URL(request.url).searchParams.get('id')))
  if (!parsed.success) return jsonError('Невалидно куче.', 400)

  const rows = (await getSql()`DELETE FROM adopt_dogs WHERE id = ${parsed.data} RETURNING *`) as DogRow[]
  if (rows.length === 0) return jsonError('Кучето не е намерено.', 404)

  await deleteBlobs(rows[0].images)
  return json({ ok: true })
}
