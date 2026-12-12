export const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })

export function hasAllowedHeaders(request: Request): boolean {
  return (
    request.headers.get('x-movemedan') === '1' &&
    request.headers.get('sec-fetch-site') !== 'cross-site'
  )
}

export function validateCredentials(
  emailRaw: unknown,
  passwordRaw: unknown,
): { ok: true; email: string; password: string } | { ok: false; error: string } {
  const email = typeof emailRaw === 'string' ? emailRaw.trim().toLowerCase() : ''
  const password = typeof passwordRaw === 'string' ? passwordRaw : ''

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    password.length < 8 ||
    password.length > 128
  ) {
    return { ok: false, error: 'Gunakan email valid dan kata sandi 8-128 karakter.' }
  }

  return { ok: true, email, password }
}

export function validateName(
  nameRaw: unknown,
): { ok: true; name: string } | { ok: false; error: string } {
  const name = typeof nameRaw === 'string' ? nameRaw.trim() : ''
  if (!name || name.length > 80) {
    return { ok: false, error: 'Nama wajib diisi, maksimal 80 karakter.' }
  }
  return { ok: true, name }
}