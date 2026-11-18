import { del } from '@vercel/blob'

const NO_STORE = { 'Cache-Control': 'no-store' }

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(data, { status, headers: { ...NO_STORE, ...headers } })
}

export function jsonError(message: string, status: number): Response {
  return json({ error: message }, status)
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export function isBlobUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname.endsWith('.public.blob.vercel-storage.com')
  } catch {
    return false
  }
}

// Снимките, прехвърлени от сайта, са в public/images и не се трият от хранилището
export async function deleteBlobs(urls: string[]): Promise<void> {
  const blobUrls = urls.filter(isBlobUrl)
  if (blobUrls.length === 0) return
  try {
    await del(blobUrls)
  } catch (error) {
    console.error('Failed to delete blobs', error)
  }
}
