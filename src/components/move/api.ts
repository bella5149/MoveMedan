import type { ActivityEventItem, MoveUser } from './types'

const CUSTOM_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'x-movemedan': '1',
}

export async function fetchAuthSession(): Promise<MoveUser | null> {
  const res = await fetch('/api/auth', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  })
  if (!res.ok) return null
  const data = await res.json().catch(() => ({}))
  return data?.user ?? null
}

export async function loginWithEmail(email: string, password: string) {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'include',
    headers: CUSTOM_HEADERS,
    body: JSON.stringify({ action: 'login', email, password }),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data }
}

export async function registerWithEmail(name: string, email: string, password: string) {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'include',
    headers: CUSTOM_HEADERS,
    body: JSON.stringify({ action: 'signup', name, email, password }),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data }
}

export async function logoutSession() {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'include',
    headers: CUSTOM_HEADERS,
    body: JSON.stringify({ action: 'logout' }),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data }
}

export async function resendVerificationEmail(email: string) {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'include',
    headers: CUSTOM_HEADERS,
    body: JSON.stringify({ action: 'resend-verification', email }),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data }
}

export async function fetchUserActivity(): Promise<ActivityEventItem[]> {
  const res = await fetch('/api/activity', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  })
  if (!res.ok) return []
  const data = await res.json().catch(() => ({}))
  return Array.isArray(data?.events) ? data.events : []
}

export async function postActivity(payload: Record<string, unknown>) {
  const res = await fetch('/api/activity', {
    method: 'POST',
    credentials: 'include',
    headers: CUSTOM_HEADERS,
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data }
}
