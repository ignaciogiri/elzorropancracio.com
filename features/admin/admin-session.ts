import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const COOKIE = 'pancracio_admin'
const MAX_AGE_SECONDS = 60 * 60 * 8

function secret(): string {
  const value = process.env.ADMIN_SESSION_SECRET
  if (!value || value.length < 32) {
    throw new Error('ADMIN_SESSION_SECRET must be set (32+ characters).')
  }
  return value
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url')
}

function safeEqual(a: string, b: string): boolean {
  // Compare digests so different lengths don't leak through timing.
  const ha = createHmac('sha256', 'cmp').update(a).digest()
  const hb = createHmac('sha256', 'cmp').update(b).digest()
  return timingSafeEqual(ha, hb)
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32)
}

export function checkPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected) return false
  return safeEqual(candidate, expected)
}

export async function startSession(): Promise<void> {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS
  const payload = String(expires)
  const jar = await cookies()
  jar.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  })
}

export async function endSession(): Promise<void> {
  const jar = await cookies()
  jar.delete(COOKIE)
}

/** The cookie, checked: signed by us and not expired. Reads the request. */
async function hasValidSession(): Promise<boolean> {
  if (!isAdminConfigured()) return false
  const value = (await cookies()).get(COOKIE)?.value
  if (!value) return false
  const [payload, signature] = value.split('.')
  if (!payload || !signature) return false
  if (!safeEqual(signature, sign(payload))) return false
  return Number(payload) > Date.now() / 1000
}

/**
 * The admin pages' guard: Next's Data Access Layer pattern for Cache
 * Components (node_modules/next/dist/docs/01-app/02-guides/
 * authentication-with-cache-components.md). `use cache: private` reads the
 * cookie and keeps the answer in this browser only, so admin pages can be
 * prefetched per session. A redirect throws, so only a "yes" is cached, for at
 * most its default few minutes; every action still re-checks with requireAdmin.
 */
export async function verifyAdmin(): Promise<void> {
  'use cache: private'
  if (!(await hasValidSession())) redirect('/admin/login')
}

/** For Server Actions and Route Handlers: re-reads the cookie on every call. */
export async function isAdmin(): Promise<boolean> {
  return hasValidSession()
}

/** Guard for Server Actions: never trust a page's earlier check. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect('/admin/login')
}
