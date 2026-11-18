import { getSql, toDog, toPhoto, type DogRow, type PhotoRow } from './_lib/db.js'

export async function GET() {
  const sql = getSql()
  const [photos, dogs] = await Promise.all([
    sql`SELECT * FROM gallery_photos ORDER BY sort_order, id`,
    sql`SELECT * FROM adopt_dogs WHERE NOT is_adopted ORDER BY created_at DESC, id DESC`
  ])

  return Response.json(
    {
      photos: (photos as PhotoRow[]).map(toPhoto),
      dogs: (dogs as DogRow[]).map(toDog)
    },
    {
      headers: {
        // Кешира се само на Vercel, за да виждат посетителите промените до секунди
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'Vercel-CDN-Cache-Control': 'public, s-maxage=5, stale-while-revalidate=30'
      }
    }
  )
}
