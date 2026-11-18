// Създава таблиците за админ панела и прехвърля сегашните снимки при първо пускане:
// node --env-file=.env.local scripts/setup-admin-db.mjs
import { neon } from '@neondatabase/serverless'
import { getFilteredGalleryImages, getStaticGalleryPhotos } from '../src/data/galleryData.ts'

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set.')
  process.exit(1)
}

const sql = neon(process.env.DATABASE_URL)

await sql`
  CREATE TABLE IF NOT EXISTS gallery_photos (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('yard', 'inside', 'food')),
    image_url TEXT NOT NULL,
    thumb_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`
await sql`CREATE INDEX IF NOT EXISTS idx_gallery_photos_order ON gallery_photos (sort_order, id)`

await sql`
  CREATE TABLE IF NOT EXISTS adopt_dogs (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    breed TEXT NOT NULL DEFAULT '',
    age TEXT NOT NULL DEFAULT '',
    gender TEXT NOT NULL DEFAULT '',
    size TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    medical_info TEXT NOT NULL DEFAULT '',
    personality TEXT[] NOT NULL DEFAULT '{}',
    images TEXT[] NOT NULL DEFAULT '{}',
    is_adopted BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`

await sql`
  CREATE TABLE IF NOT EXISTS admin_login_attempts (
    id BIGSERIAL PRIMARY KEY,
    ip TEXT NOT NULL,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`
await sql`CREATE INDEX IF NOT EXISTS idx_admin_login_attempts ON admin_login_attempts (ip, attempted_at)`

const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM gallery_photos`

if (count === 0) {
  const photos = getFilteredGalleryImages('all', getStaticGalleryPhotos())
  for (const [index, photo] of photos.entries()) {
    await sql`
      INSERT INTO gallery_photos (title, category, image_url, thumb_url, sort_order)
      VALUES (${photo.title}, ${photo.category}, ${photo.imageUrl}, ${photo.thumbUrl}, ${index * 10})
    `
  }
  console.log(`Imported ${photos.length} gallery photos.`)
} else {
  console.log(`Gallery already has ${count} photos, nothing imported.`)
}
