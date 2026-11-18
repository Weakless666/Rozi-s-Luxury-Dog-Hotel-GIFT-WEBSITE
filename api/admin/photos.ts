import { z } from 'zod'
import { requireAdmin } from '../_lib/auth.js'
import { getSql, toPhoto, type PhotoRow } from '../_lib/db.js'
import { deleteBlobs, isBlobUrl, json, jsonError, readJson } from '../_lib/http.js'

const category = z.enum(['yard', 'inside', 'food'])
const title = z.string().trim().min(1).max(120)
const blobUrl = z.string().max(500).refine(isBlobUrl)
const id = z.number().int().positive()

const createSchema = z.object({ title, category, imageUrl: blobUrl, thumbUrl: blobUrl })
const updateSchema = z.object({ id, title: title.optional(), category: category.optional() })
const reorderSchema = z.object({ ids: z.array(id).min(1).max(1000) })

export async function GET(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const rows = (await getSql()`SELECT * FROM gallery_photos ORDER BY sort_order, id`) as PhotoRow[]
  return json({ photos: rows.map(toPhoto) })
}

export async function POST(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const parsed = createSchema.safeParse(await readJson(request))
  if (!parsed.success) return jsonError('Невалидни данни за снимката.', 400)

  const photo = parsed.data
  const rows = (await getSql()`
    INSERT INTO gallery_photos (title, category, image_url, thumb_url, sort_order)
    VALUES (
      ${photo.title}, ${photo.category}, ${photo.imageUrl}, ${photo.thumbUrl},
      (SELECT COALESCE(MIN(sort_order), 0) - 10 FROM gallery_photos)
    )
    RETURNING *
  `) as PhotoRow[]
  return json({ photo: toPhoto(rows[0]) }, 201)
}

export async function PATCH(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const parsed = updateSchema.safeParse(await readJson(request))
  if (!parsed.success) return jsonError('Невалидни данни за снимката.', 400)

  const photo = parsed.data
  const rows = (await getSql()`
    UPDATE gallery_photos
    SET title = COALESCE(${photo.title ?? null}::text, title),
        category = COALESCE(${photo.category ?? null}::text, category)
    WHERE id = ${photo.id}
    RETURNING *
  `) as PhotoRow[]
  if (rows.length === 0) return jsonError('Снимката не е намерена.', 404)
  return json({ photo: toPhoto(rows[0]) })
}

export async function PUT(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const parsed = reorderSchema.safeParse(await readJson(request))
  if (!parsed.success) return jsonError('Невалиден ред на снимките.', 400)

  await getSql()`
    UPDATE gallery_photos AS photo
    SET sort_order = ordered.position * 10
    FROM unnest(${parsed.data.ids}::int[]) WITH ORDINALITY AS ordered(id, position)
    WHERE photo.id = ordered.id
  `
  return json({ ok: true })
}

export async function DELETE(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  const parsed = id.safeParse(Number(new URL(request.url).searchParams.get('id')))
  if (!parsed.success) return jsonError('Невалидна снимка.', 400)

  const rows = (await getSql()`
    DELETE FROM gallery_photos WHERE id = ${parsed.data} RETURNING *
  `) as PhotoRow[]
  if (rows.length === 0) return jsonError('Снимката не е намерена.', 404)

  await deleteBlobs([rows[0].image_url, rows[0].thumb_url])
  return json({ ok: true })
}
