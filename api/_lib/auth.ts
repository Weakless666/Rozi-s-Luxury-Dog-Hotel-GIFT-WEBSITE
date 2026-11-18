import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { jsonError } from './http.js'

const COOKIE_NAME = '__Host-rozi-admin'
const SESSION_SECONDS = 60 * 60 * 24 * 7

function sha256(value: string): Buffer {
  return createHash('sha256').update(value).digest()
}

// Ключът зависи от паролата: смяната ѝ прекратява всички активни сесии
function getSigningKey(): Buffer | null {
  const { ADMIN_PASSWORD, ADMIN_SESSION_SECRET } = process.env
  if (!ADMIN_PASSWORD || !ADMIN_SESSION_SECRET) return null
  return sha256(`${ADMIN_SESSION_SECRET}:${ADMIN_PASSWORD}`)
}

function sign(expiresAt: string, key: Buffer): string {
  return createHmac('sha256', key).update(expiresAt).digest('hex')
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b)
}

export function isAuthConfigured(): boolean {
  return getSigningKey() !== null
}

export function passwordMatches(candidate: string): boolean {
  const { ADMIN_PASSWORD } = process.env
  return Boolean(ADMIN_PASSWORD) && safeEqual(sha256(candidate), sha256(ADMIN_PASSWORD as string))
}

export function createSessionCookie(): string {
  const key = getSigningKey()
  if (!key) throw new Error('Admin auth is not configured')
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS)
  const token = `${expiresAt}.${sign(expiresAt, key)}`
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`
}

export function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
}

export function isAuthenticated(request: Request): boolean {
  const key = getSigningKey()
  if (!key) return false

  const cookie = (request.headers.get('cookie') ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`))
  if (!cookie) return false

  const [expiresAt, signature] = cookie.slice(COOKIE_NAME.length + 1).split('.')
  if (!expiresAt || !signature || Number(expiresAt) * 1000 < Date.now()) return false

  return safeEqual(Buffer.from(signature), Buffer.from(sign(expiresAt, key)))
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

/** Връща отговор за грешка, ако заявката не е от влязъл администратор. */
export function requireAdmin(request: Request): Response | null {
  if (request.method !== 'GET' && !isSameOrigin(request)) {
    return jsonError('Заявката е отказана.', 403)
  }
  if (!isAuthenticated(request)) {
    return jsonError('Моля, влезте отново.', 401)
  }
  return null
}
