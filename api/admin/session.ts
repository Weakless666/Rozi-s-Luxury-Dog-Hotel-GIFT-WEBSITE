import { z } from 'zod'
import {
  clearSessionCookie,
  createSessionCookie,
  isAuthConfigured,
  isAuthenticated,
  isSameOrigin,
  passwordMatches
} from '../_lib/auth.js'
import { getSql } from '../_lib/db.js'
import { json, jsonError, readJson } from '../_lib/http.js'

const MAX_ATTEMPTS_PER_IP = 5
const MAX_ATTEMPTS_TOTAL = 30

const loginSchema = z.object({ password: z.string().min(1).max(200) })

function getClientIp(request: Request): string {
  return request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
}

export async function GET(request: Request) {
  return json({ authenticated: isAuthenticated(request), configured: isAuthConfigured() })
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError('Заявката е отказана.', 403)
  if (!isAuthConfigured()) return jsonError('Паролата за панела още не е настроена.', 503)

  const parsed = loginSchema.safeParse(await readJson(request))
  if (!parsed.success) return jsonError('Въведете парола.', 400)

  const sql = getSql()
  const ip = getClientIp(request)
  const [attempts] = (await sql`
    SELECT
      COUNT(*) FILTER (WHERE ip = ${ip})::int AS by_ip,
      COUNT(*)::int AS total
    FROM admin_login_attempts
    WHERE attempted_at > now() - interval '15 minutes'
  `) as { by_ip: number; total: number }[]

  if (attempts.by_ip >= MAX_ATTEMPTS_PER_IP || attempts.total >= MAX_ATTEMPTS_TOTAL) {
    return jsonError('Твърде много опити. Опитайте отново след 15 минути.', 429)
  }

  if (!passwordMatches(parsed.data.password)) {
    await sql`INSERT INTO admin_login_attempts (ip) VALUES (${ip})`
    await sql`DELETE FROM admin_login_attempts WHERE attempted_at < now() - interval '1 day'`
    return jsonError('Грешна парола.', 401)
  }

  await sql`DELETE FROM admin_login_attempts WHERE ip = ${ip}`
  return json({ authenticated: true }, 200, { 'Set-Cookie': createSessionCookie() })
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return jsonError('Заявката е отказана.', 403)
  return json({ authenticated: false }, 200, { 'Set-Cookie': clearSessionCookie() })
}
