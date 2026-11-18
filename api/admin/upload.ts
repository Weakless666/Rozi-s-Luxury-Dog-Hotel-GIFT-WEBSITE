import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { requireAdmin } from '../_lib/auth.js'
import { json, jsonError, readJson } from '../_lib/http.js'

const MAX_IMAGE_BYTES = 8 * 1024 * 1024

export async function POST(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied

  try {
    const result = await handleUpload({
      request,
      body: (await readJson(request)) as HandleUploadBody,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^(gallery|dogs)\/[\w-]+\.jpg$/.test(pathname)) {
          throw new Error('Invalid upload path')
        }
        return {
          allowedContentTypes: ['image/jpeg'],
          maximumSizeInBytes: MAX_IMAGE_BYTES,
          addRandomSuffix: true
        }
      }
    })
    return json(result)
  } catch (error) {
    console.error('Upload token failed', error)
    return jsonError('Снимката не можа да се качи.', 400)
  }
}
